// Enhanced PluginManager v2.0 with ZIP Upload Support
const fs = require('fs');
const path = require('path');
const express = require('express');
const AdmZip = require('adm-zip');
const semver = require('semver');

class PluginManager {
    constructor(app, sequelize) {
        this.app = app;
        this.sequelize = sequelize;
        this.pluginsPath = path.join(__dirname, '../../plugins');
        this.activePlugins = new Map();
        this.routes = express.Router();
    }

    /**
     * Initialize all plugins
     */
    async initialize() {
        console.log('[PluginManager] Initializing Plugin System v2.0...');
        console.log('[PluginManager] Scanning path:', this.pluginsPath);

        if (!fs.existsSync(this.pluginsPath)) {
            console.log('[PluginManager] Creating plugins directory...');
            fs.mkdirSync(this.pluginsPath, { recursive: true });
        }

        const pluginFolders = fs.readdirSync(this.pluginsPath);
        console.log('[PluginManager] Found folders:', pluginFolders);

        for (const folder of pluginFolders) {
            await this.loadPlugin(folder);
        }

        console.log(`[PluginManager] Initialization complete. Loaded ${this.activePlugins.size} plugins.`);
        return this.routes;
    }

    /**
     * Load a single plugin
     */
    async loadPlugin(folderName) {
        const pluginPath = path.join(this.pluginsPath, folderName);
        const manifestPath = path.join(pluginPath, 'manifest.json');

        if (!fs.existsSync(manifestPath)) {
            console.warn(`[PluginManager] Skipped ${folderName}: No manifest.json found.`);
            return;
        }

        try {
            const manifest = require(manifestPath);

            if (!manifest.active) {
                console.log(`[PluginManager] Skipped ${folderName}: Plugin is inactive.`);
                return;
            }

            // Check compatibility
            await this.checkCompatibility(manifest);

            // Install NPM dependencies if package.json exists
            await this.installNpmDependencies(pluginPath);

            // Run database migrations
            await this.runMigrations(pluginPath, manifest);

            // Load routes if they exist
            if (manifest.routes && manifest.routes.api) {
                const routesPath = path.join(pluginPath, manifest.routes.api);
                if (fs.existsSync(routesPath)) {
                    const pluginRoutes = require(routesPath);
                    this.routes.use(manifest.routes.mountPath || `/${manifest.slug}`, pluginRoutes);
                    console.log(`[PluginManager] Mounted routes for ${manifest.name} at ${manifest.routes.mountPath}`);
                }
            }

            // Run init script if exists
            const initPath = path.join(pluginPath, 'init.js');
            if (fs.existsSync(initPath)) {
                const initScript = require(initPath);
                if (typeof initScript === 'function') {
                    await initScript(this.app, this.sequelize);
                    console.log(`[PluginManager] Executed init script for ${manifest.name}`);
                }
            }

            // Store plugin info
            this.activePlugins.set(manifest.slug, {
                ...manifest,
                path: pluginPath
            });

            console.log(`[PluginManager] ✓ Loaded ${manifest.name} v${manifest.version}`);
        } catch (error) {
            console.error(`[PluginManager] Failed to load ${folderName}:`, error.message);
        }
    }

    /**
     * Upload and install plugin from ZIP
     */
    async uploadPlugin(zipBuffer) {
        const tempDir = path.join(this.pluginsPath, '.temp', Date.now().toString());
        fs.mkdirSync(tempDir, { recursive: true });

        try {
            // Extract ZIP
            const zip = new AdmZip(zipBuffer);
            zip.extractAllTo(tempDir, true);

            // Find manifest.json
            const manifestPath = this.findManifest(tempDir);
            if (!manifestPath) {
                throw new Error('manifest.json not found in ZIP');
            }

            const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

            // Validate manifest
            this.validateManifest(manifest);

            // Check compatibility
            await this.checkCompatibility(manifest);

            // Check if plugin already exists
            const targetPath = path.join(this.pluginsPath, manifest.slug);
            if (fs.existsSync(targetPath)) {
                // Version check
                const existingManifest = require(path.join(targetPath, 'manifest.json'));
                if (semver.lte(manifest.version, existingManifest.version)) {
                    throw new Error(`Plugin ${manifest.slug} v${manifest.version} is not newer than existing v${existingManifest.version}`);
                }

                // Backup existing version
                const backupPath = path.join(this.pluginsPath, manifest.slug, 'versions', existingManifest.version);
                fs.mkdirSync(backupPath, { recursive: true });
                this.copyDir(targetPath, backupPath);
                console.log(`[PluginManager] Backed up existing version to ${backupPath}`);

                // Remove old version
                fs.rmSync(targetPath, { recursive: true, force: true });
            }

            // Move extracted plugin to plugins directory
            const extractedPluginPath = path.dirname(manifestPath);
            fs.renameSync(extractedPluginPath, targetPath);

            // Install NPM dependencies
            await this.installNpmDependencies(targetPath);

            // Run migrations
            await this.runMigrations(targetPath, manifest);

            // Load plugin
            await this.loadPlugin(manifest.slug);

            // Cleanup temp directory
            fs.rmSync(tempDir, { recursive: true, force: true });

            console.log(`[PluginManager] ✓ Successfully installed ${manifest.name} v${manifest.version}`);
            return manifest;
        } catch (error) {
            // Cleanup on error
            if (fs.existsSync(tempDir)) {
                fs.rmSync(tempDir, { recursive: true, force: true });
            }
            throw error;
        }
    }

    /**
     * Find manifest.json in extracted directory
     */
    findManifest(dir) {
        const files = fs.readdirSync(dir);
        for (const file of files) {
            const filePath = path.join(dir, file);
            const stat = fs.statSync(filePath);

            if (stat.isDirectory()) {
                const manifestPath = path.join(filePath, 'manifest.json');
                if (fs.existsSync(manifestPath)) {
                    return manifestPath;
                }
                // Recursive search
                const found = this.findManifest(filePath);
                if (found) return found;
            }
        }
        return null;
    }

    /**
     * Validate manifest.json structure
     */
    validateManifest(manifest) {
        const required = ['name', 'slug', 'version', 'author'];
        for (const field of required) {
            if (!manifest[field]) {
                throw new Error(`Missing required field: ${field}`);
            }
        }

        // Validate slug to prevent path traversal attacks
        if (!this.isValidSlug(manifest.slug)) {
            throw new Error(`Invalid plugin slug: ${manifest.slug}. Slug must not contain path traversal sequences.`);
        }

        if (!semver.valid(manifest.version)) {
            throw new Error(`Invalid version format: ${manifest.version}`);
        }
    }

    /**
     * Validate plugin slug to prevent path traversal
     * @param {string} slug - The plugin slug to validate
     * @returns {boolean} True if slug is valid
     */
    isValidSlug(slug) {
        if (typeof slug !== 'string' || slug.length === 0) {
            return false;
        }
        
        // Prevent path traversal sequences
        if (slug.includes('..') || slug.includes('/') || slug.includes('\\')) {
            return false;
        }
        
        // Slug should only contain alphanumeric characters, hyphens, and underscores
        // This is a common convention for plugin slugs
        const slugRegex = /^[a-zA-Z0-9_-]+$/;
        return slugRegex.test(slug);
    }

    /**
     * Check compatibility with core and other plugins
     */
    async checkCompatibility(manifest) {
        // Check core version
        if (manifest.compatibility && manifest.compatibility.core) {
            const coreVersion = require('../../../package.json').version;
            if (!semver.satisfies(coreVersion, manifest.compatibility.core)) {
                throw new Error(
                    `Plugin requires core ${manifest.compatibility.core}, but current is ${coreVersion}`
                );
            }
        }

        // Check Node.js version
        if (manifest.compatibility && manifest.compatibility.node) {
            if (!semver.satisfies(process.version, manifest.compatibility.node)) {
                throw new Error(
                    `Plugin requires Node.js ${manifest.compatibility.node}, but current is ${process.version}`
                );
            }
        }

        // Check plugin dependencies
        if (manifest.dependencies) {
            for (const [depSlug, depVersion] of Object.entries(manifest.dependencies)) {
                const depPlugin = this.activePlugins.get(depSlug);
                if (!depPlugin) {
                    throw new Error(`Required plugin ${depSlug} is not installed`);
                }
                if (!semver.satisfies(depPlugin.version, depVersion)) {
                    throw new Error(
                        `Plugin requires ${depSlug} ${depVersion}, but current is ${depPlugin.version}`
                    );
                }
            }
        }
    }

    /**
     * Install NPM dependencies
     */
    async installNpmDependencies(pluginPath) {
        const packageJsonPath = path.join(pluginPath, 'package.json');
        if (!fs.existsSync(packageJsonPath)) {
            return;
        }

        console.log(`[PluginManager] Installing NPM dependencies for plugin...`);
        const { execSync } = require('child_process');

        try {
            execSync('npm install --production', {
                cwd: pluginPath,
                stdio: 'inherit'
            });
            console.log(`[PluginManager] ✓ NPM dependencies installed`);
        } catch (error) {
            console.error(`[PluginManager] Failed to install NPM dependencies:`, error.message);
            throw error;
        }
    }

    /**
     * Run database migrations
     */
    async runMigrations(pluginPath, manifest) {
        if (!manifest.database || !manifest.database.migrations) {
            return;
        }

        const migrationsPath = path.join(pluginPath, manifest.database.migrations);
        if (!fs.existsSync(migrationsPath)) {
            return;
        }

        console.log(`[PluginManager] Running migrations for ${manifest.name}...`);

        // Create PluginMigrations table if not exists (PostgreSQL compatible)
        await this.sequelize.query(`
            CREATE TABLE IF NOT EXISTS "PluginMigrations" (
                "id" SERIAL PRIMARY KEY,
                "name" VARCHAR(255) NOT NULL,
                "plugin" VARCHAR(255) NOT NULL,
                "executedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT "unique_migration" UNIQUE ("name", "plugin")
            )
        `);

        const migrationFiles = fs.readdirSync(migrationsPath)
            .filter(f => f.endsWith('.js'))
            .sort();

        for (const file of migrationFiles) {
            // Check if already executed
            const [executed] = await this.sequelize.query(
                `SELECT * FROM "PluginMigrations" WHERE name = ? AND plugin = ?`,
                { replacements: [file, manifest.slug] }
            );

            if (executed.length > 0) {
                console.log(`[PluginManager] Skipping migration ${file} (already executed)`);
                continue;
            }

            // Run migration
            console.log(`[PluginManager] Running migration ${file}...`);
            const migration = require(path.join(migrationsPath, file));

            try {
                await migration.up(this.sequelize.queryInterface, this.sequelize);

                // Record execution
                await this.sequelize.query(
                    `INSERT INTO "PluginMigrations" (name, plugin) VALUES (?, ?)`,
                    { replacements: [file, manifest.slug] }
                );

                console.log(`[PluginManager] ✓ Migration ${file} completed`);
            } catch (error) {
                console.error(`[PluginManager] Migration ${file} failed:`, error.message);
                throw error;
            }
        }
    }

    /**
     * Activate plugin
     */
    async activatePlugin(slug) {
        const pluginPath = path.join(this.pluginsPath, slug);
        const manifestPath = path.join(pluginPath, 'manifest.json');

        if (!fs.existsSync(manifestPath)) {
            throw new Error(`Plugin ${slug} not found`);
        }

        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        manifest.active = true;

        fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

        // Reload plugin
        await this.loadPlugin(slug);

        console.log(`[PluginManager] ✓ Activated ${manifest.name}`);
    }

    /**
     * Deactivate plugin
     */
    async deactivatePlugin(slug) {
        const pluginPath = path.join(this.pluginsPath, slug);
        const manifestPath = path.join(pluginPath, 'manifest.json');

        if (!fs.existsSync(manifestPath)) {
            throw new Error(`Plugin ${slug} not found`);
        }

        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        manifest.active = false;

        fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

        // Remove from active plugins
        this.activePlugins.delete(slug);

        console.log(`[PluginManager] ✓ Deactivated ${manifest.name}`);
    }

    /**
     * Get all plugins (active and inactive)
     */
    getAllPlugins() {
        const plugins = [];
        const pluginFolders = fs.readdirSync(this.pluginsPath)
            .filter(f => !f.startsWith('.'));

        for (const folder of pluginFolders) {
            const manifestPath = path.join(this.pluginsPath, folder, 'manifest.json');
            if (fs.existsSync(manifestPath)) {
                const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
                plugins.push(manifest);
            }
        }

        return plugins;
    }

    /**
     * Health check for a plugin
     */
    async healthCheck(slug) {
        const plugin = this.activePlugins.get(slug);
        if (!plugin) {
            return { status: 'inactive', message: 'Plugin not loaded' };
        }

        try {
            // Check if routes are responding (if plugin has routes)
            if (plugin.routes && plugin.routes.mountPath) {
                // Basic health check - plugin is loaded and routes are mounted
                return { status: 'healthy', message: 'Plugin is active and routes are mounted' };
            }

            return { status: 'healthy', message: 'Plugin is active' };
        } catch (error) {
            return { status: 'unhealthy', message: error.message };
        }
    }

    /**
     * Copy directory recursively
     */
    copyDir(src, dest) {
        fs.mkdirSync(dest, { recursive: true });
        const entries = fs.readdirSync(src, { withFileTypes: true });

        for (const entry of entries) {
            const srcPath = path.join(src, entry.name);
            const destPath = path.join(dest, entry.name);

            if (entry.isDirectory()) {
                this.copyDir(srcPath, destPath);
            } else {
                fs.copyFileSync(srcPath, destPath);
            }
        }
    }
}

module.exports = PluginManager;
