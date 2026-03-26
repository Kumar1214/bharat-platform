const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const TerminalService = require('../../shared/services/TerminalService');
const { protect, authorize } = require('../../shared/middleware/protect');

// Base path for file operations (Restricted to project root for now)
const BASE_PATH = path.resolve(__dirname, '../../../../');

// Apply security middleware to all routes
router.use(protect);
router.use(authorize('admin'));

// @route   GET /api/file-manager/files
// @desc    List files in a directory
router.get('/files', async (req, res) => {
    try {
        const { dir = '' } = req.query;
        // Basic security check: prevent directory traversal outside root
        if (dir.includes('..')) {
            return res.status(403).json({ success: false, message: 'Access Denied: Path traversal detected.' });
        }

        const targetPath = path.join(BASE_PATH, dir);

        // Optimization: Use fs.promises.readdir to avoid blocking the event loop
        try {
            await fs.promises.access(targetPath);
        } catch (e) {
            return res.status(404).json({ success: false, message: 'Directory not found.' });
        }

        const items = await fs.promises.readdir(targetPath, { withFileTypes: true });

        // Processing in chunks to avoid blocking the event loop with too many microtasks
        const files = [];
        const CONCURRENCY_LIMIT = 50;

        for (let i = 0; i < items.length; i += CONCURRENCY_LIMIT) {
            const chunk = items.slice(i, i + CONCURRENCY_LIMIT);
            const chunkPromises = chunk.map(async (item) => {
                const itemPath = path.join(dir, item.name);
                let size = 0;

                // Directories don't need size. Files need stat.
                if (!item.isDirectory()) {
                    try {
                        // Use full system path for stat
                        const fullPath = path.join(targetPath, item.name);
                        const stats = await fs.promises.stat(fullPath);
                        size = stats.size;
                    } catch (e) {
                        // Race condition: file deleted between readdir and stat
                        // Return null to filter out
                        return null;
                    }
                }

                return {
                    name: item.name,
                    type: item.isDirectory() ? 'directory' : 'file',
                    path: itemPath,
                    size: size
                };
            });

            const chunkResults = await Promise.all(chunkPromises);
            files.push(...chunkResults.filter(f => f !== null));
        }

        res.json({ success: true, data: files, currentPath: dir });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/file-manager/content
// @desc    Read file content
router.get('/content', async (req, res) => {
    try {
        const { filePath } = req.query;
        if (!filePath || filePath.includes('..')) {
            return res.status(400).json({ success: false, message: 'Invalid file path.' });
        }

        const fullPath = path.join(BASE_PATH, filePath);

        // Prevent reading sensetive files (like .env) via this endpoint
        if (filePath.includes('.env')) {
            return res.status(403).json({ success: false, message: 'Access to environment files is restricted for security.' });
        }

        const content = await fs.promises.readFile(fullPath, 'utf8');
        res.json({ success: true, data: content });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/file-manager/save
// @desc    Save file content (AI Edit)
router.post('/save', async (req, res) => {
    try {
        if (process.env.NODE_ENV === 'production') {
            return res.status(403).json({ success: false, message: 'File saving via API is disabled in production environments.' });
        }

        const { filePath, content } = req.body;
        if (!filePath || filePath.includes('..')) {
            return res.status(400).json({ success: false, message: 'Invalid file path.' });
        }

        const fullPath = path.join(BASE_PATH, filePath);
        await fs.promises.writeFile(fullPath, content, 'utf8');

        res.json({ success: true, message: 'File saved successfully.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/file-manager/terminal
// @desc    Execute terminal command
router.post('/terminal', async (req, res) => {
    try {
        if (process.env.NODE_ENV === 'production') {
            return res.status(403).json({ success: false, message: 'Remote code execution via API is strictly disabled in production.' });
        }

        const { command } = req.body;
        if (!command) return res.status(400).json({ message: 'Command required' });

        const output = await TerminalService.execute(command);
        res.json({ success: true, output });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, stderr: error.stderr });
    }
});

module.exports = router;
