import React, { useState, useEffect } from 'react';
import {
    Box,
    Button,
    Card,
    CardContent,
    CardHeader,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid,
    IconButton,
    LinearProgress,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
    Alert
} from '@mui/material';
import {
    Upload,
    Power,
    PowerOff,
    RotateCcw,
    Activity,
    Delete,
    CheckCircle,
    Error as ErrorIcon
} from 'lucide-react';

const PluginManager = () => {
    const [plugins, setPlugins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [selectedFile, setSelectedFile] = useState(null);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    useEffect(() => {
        fetchPlugins();
    }, []);

    const fetchPlugins = async () => {
        try {
            const res = await fetch('/api/admin/plugins', {
                credentials: 'include'
            });
            const data = await res.json();
            if (data.success) {
                setPlugins(data.data);
            }
        } catch (error) {
            setError('Failed to load plugins');
        } finally {
            setLoading(false);
        }
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (!file.name.endsWith('.zip')) {
                setError('Please select a .zip file');
                return;
            }
            setSelectedFile(file);
            setError(null);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            setError('Please select a file');
            return;
        }

        setUploading(true);
        setUploadProgress(0);
        setError(null);
        setSuccess(null);

        const formData = new FormData();
        formData.append('plugin', selectedFile);

        try {
            const xhr = new XMLHttpRequest();

            xhr.upload.addEventListener('progress', (e) => {
                if (e.lengthComputable) {
                    const percentComplete = (e.loaded / e.total) * 100;
                    setUploadProgress(percentComplete);
                }
            });

            xhr.addEventListener('load', () => {
                if (xhr.status === 200) {
                    const data = JSON.parse(xhr.responseText);
                    setSuccess(data.message);
                    setSelectedFile(null);
                    fetchPlugins();
                } else {
                    const data = JSON.parse(xhr.responseText);
                    setError(data.message || 'Upload failed');
                }
                setUploading(false);
                setUploadProgress(0);
            });

            xhr.addEventListener('error', () => {
                setError('Upload failed');
                setUploading(false);
                setUploadProgress(0);
            });

            xhr.open('POST', '/api/admin/plugins/upload');
            xhr.withCredentials = true;
            xhr.send(formData);
        } catch (error) {
            setError(error.message);
            setUploading(false);
            setUploadProgress(0);
        }
    };

    const togglePlugin = async (slug, currentStatus) => {
        const action = currentStatus ? 'deactivate' : 'activate';
        try {
            const res = await fetch(`/api/admin/plugins/${slug}/${action}`, {
                method: 'PUT',
                credentials: 'include'
            });
            const data = await res.json();
            if (data.success) {
                setSuccess(data.message);
                fetchPlugins();
            } else {
                setError(data.message);
            }
        } catch (error) {
            setError(`Failed to ${action} plugin`);
        }
    };

    const checkHealth = async (slug) => {
        try {
            const res = await fetch(`/api/admin/plugins/${slug}/health`, {
                credentials: 'include'
            });
            const data = await res.json();
            if (data.success) {
                toast.success(`Health Status: ${data.data.status} - ${data.data.message}`);
            }
        } catch (error) {
            setError('Failed to check health');
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box p={3}>
            <Typography variant="h4" gutterBottom>
                Plugin Manager
            </Typography>

            {error && (
                <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            {success && (
                <Alert severity="success" onClose={() => setSuccess(null)} sx={{ mb: 2 }}>
                    {success}
                </Alert>
            )}

            {/* Upload Section */}
            <Card sx={{ mb: 3 }}>
                <CardHeader title="Upload New Plugin" />
                <CardContent>
                    <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} md={6}>
                            <input
                                type="file"
                                accept=".zip"
                                onChange={handleFileSelect}
                                style={{ display: 'none' }}
                                id="plugin-upload"
                                disabled={uploading}
                            />
                            <label htmlFor="plugin-upload">
                                <Button
                                    variant="outlined"
                                    component="span"
                                    startIcon={<Upload />}
                                    disabled={uploading}
                                    fullWidth
                                >
                                    Select Plugin (.zip)
                                </Button>
                            </label>
                            {selectedFile && (
                                <Typography variant="body2" sx={{ mt: 1 }}>
                                    Selected: {selectedFile.name}
                                </Typography>
                            )}
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={handleUpload}
                                disabled={!selectedFile || uploading}
                                fullWidth
                            >
                                {uploading ? 'Uploading...' : 'Upload & Install'}
                            </Button>
                        </Grid>
                    </Grid>

                    {uploading && (
                        <Box sx={{ mt: 2 }}>
                            <LinearProgress variant="determinate" value={uploadProgress} />
                            <Typography variant="body2" align="center" sx={{ mt: 1 }}>
                                {Math.round(uploadProgress)}%
                            </Typography>
                        </Box>
                    )}
                </CardContent>
            </Card>

            {/* Plugins List */}
            <Card>
                <CardHeader title="Installed Plugins" />
                <CardContent>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Name</TableCell>
                                <TableCell>Version</TableCell>
                                <TableCell>Author</TableCell>
                                <TableCell>Description</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {plugins.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">
                                        No plugins installed
                                    </TableCell>
                                </TableRow>
                            ) : (
                                plugins.map((plugin) => (
                                    <TableRow key={plugin.slug}>
                                        <TableCell>
                                            <Typography variant="subtitle2">{plugin.name}</Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Chip label={`v${plugin.version}`} size="small" />
                                        </TableCell>
                                        <TableCell>{plugin.author}</TableCell>
                                        <TableCell>
                                            <Typography variant="body2" noWrap sx={{ maxWidth: 300 }}>
                                                {plugin.description}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={plugin.active ? 'Active' : 'Inactive'}
                                                color={plugin.active ? 'success' : 'default'}
                                                size="small"
                                                icon={plugin.active ? <CheckCircle size={16} /> : <ErrorIcon size={16} />}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Box display="flex" gap={1}>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => togglePlugin(plugin.slug, plugin.active)}
                                                    color={plugin.active ? 'error' : 'success'}
                                                    title={plugin.active ? 'Deactivate' : 'Activate'}
                                                >
                                                    {plugin.active ? <PowerOff size={18} /> : <Power size={18} />}
                                                </IconButton>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => checkHealth(plugin.slug)}
                                                    color="primary"
                                                    title="Health Check"
                                                >
                                                    <Activity size={18} />
                                                </IconButton>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Instructions */}
            <Card sx={{ mt: 3 }}>
                <CardHeader title="How to Create a Plugin" />
                <CardContent>
                    <Typography variant="body2" paragraph>
                        1. Create a folder with your plugin name (e.g., <code>my-plugin</code>)
                    </Typography>
                    <Typography variant="body2" paragraph>
                        2. Add a <code>manifest.json</code> file with plugin metadata
                    </Typography>
                    <Typography variant="body2" paragraph>
                        3. Add your plugin code (routes, models, controllers, etc.)
                    </Typography>
                    <Typography variant="body2" paragraph>
                        4. Zip the folder and upload it here
                    </Typography>
                    <Typography variant="body2" paragraph>
                        5. The plugin will be automatically installed and activated
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                        See <code>.agent/PLUGIN_ARCHITECTURE_SPEC.md</code> for detailed documentation
                    </Typography>
                </CardContent>
            </Card>
        </Box>
    );
};

export default PluginManager;
