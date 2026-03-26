import React, { useState, useEffect } from 'react';
import {
    Box,
    Button,
    Card,
    CardContent,
    CardHeader,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    Typography,
    Alert,
    Switch,
    FormControlLabel,
    MenuItem,
    TablePagination
} from '@mui/material';
import {
    Add,
    Edit,
    Delete,
    Visibility,
    VisibilityOff,
    ContentCopy
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const AllPages = () => {
    const navigate = useNavigate();
    const [pages, setPages] = useState([]);
    const [filteredPages, setFilteredPages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [deleteDialog, setDeleteDialog] = useState({ open: false, page: null });

    // Filters & Pagination
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [page, setPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(25);

    useEffect(() => {
        fetchPages();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [pages, searchTerm, typeFilter, statusFilter]);

    const fetchPages = async () => {
        try {
            const res = await fetch('/api/pages', {
                credentials: 'include'
            });
            const data = await res.json();
            setPages(data);
        } catch (error) {
            setError('Failed to load pages');
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...pages];

        if (searchTerm) {
            filtered = filtered.filter(p =>
                p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.slug.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (typeFilter !== 'all') {
            filtered = filtered.filter(p => p.type === typeFilter);
        }

        if (statusFilter !== 'all') {
            const isPublished = statusFilter === 'published';
            filtered = filtered.filter(p => p.isPublished === isPublished);
        }

        setFilteredPages(filtered);
        setPage(1);
    };

    const handleDelete = async () => {
        try {
            const res = await fetch(`/api/pages/${deleteDialog.page.slug}`, {
                method: 'DELETE',
                credentials: 'include'
            });

            if (res.ok) {
                fetchPages();
                setDeleteDialog({ open: false, page: null });
            }
        } catch (error) {
            setError('Failed to delete page');
        }
    };

    const handleTogglePublish = async (page) => {
        try {
            const res = await fetch(`/api/pages/${page.slug}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    isPublished: !page.isPublished
                })
            });

            if (res.ok) {
                fetchPages();
            }
        } catch (error) {
            setError('Failed to update page');
        }
    };

    const handleDuplicate = async (page) => {
        try {
            const res = await fetch('/api/pages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    slug: `${page.slug}-copy`,
                    title: `${page.title} (Copy)`,
                    metaTitle: page.metaTitle,
                    metaDescription: page.metaDescription,
                    sections: page.sections
                })
            });

            if (res.ok) {
                fetchPages();
            }
        } catch (error) {
            setError('Failed to duplicate page');
        }
    };

    if (loading) return <Typography>Loading...</Typography>;

    return (
        <Box p={3}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">All Pages</Typography>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<Add />}
                    onClick={() => navigate('/admin/pages/new')}
                >
                    Add New Page
                </Button>
            </Box>

            {error && (
                <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            {/* Filters */}
            <Card sx={{ mb: 2 }}>
                <CardContent>
                    <Box display="flex" gap={2} flexWrap="wrap">
                        <TextField
                            label="Search"
                            variant="outlined"
                            size="small"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            sx={{ minWidth: 250 }}
                            placeholder="Search by title or slug..."
                        />
                        <TextField
                            select
                            label="Type"
                            size="small"
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                            sx={{ minWidth: 150 }}
                        >
                            <MenuItem value="all">All Types</MenuItem>
                            <MenuItem value="system">System</MenuItem>
                            <MenuItem value="custom">Custom</MenuItem>
                        </TextField>
                        <TextField
                            select
                            label="Status"
                            size="small"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            sx={{ minWidth: 150 }}
                        >
                            <MenuItem value="all">All Status</MenuItem>
                            <MenuItem value="published">Published</MenuItem>
                            <MenuItem value="draft">Draft</MenuItem>
                        </TextField>
                        <Box flexGrow={1} />
                        <Typography variant="body2" sx={{ alignSelf: 'center' }}>
                            {filteredPages.length} pages
                        </Typography>
                    </Box>
                </CardContent>
            </Card>

            <Card>
                <CardContent>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Title</TableCell>
                                <TableCell>Slug</TableCell>
                                <TableCell>Type</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Last Updated</TableCell>
                                <TableCell>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredPages.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">
                                        No pages found. {searchTerm || typeFilter !== 'all' || statusFilter !== 'all' ? 'Try adjusting filters.' : 'Create your first page!'}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredPages
                                    .slice((page - 1) * rowsPerPage, page * rowsPerPage)
                                    .map((pageItem) => (
                                        <TableRow key={pageItem.slug}>
                                            <TableCell>
                                                <Typography variant="subtitle2">{pageItem.title}</Typography>
                                            </TableCell>
                                            <TableCell>
                                                <code>/{pageItem.slug}</code>
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={pageItem.type === 'system' ? 'System' : 'Custom'}
                                                    color={pageItem.type === 'system' ? 'primary' : 'default'}
                                                    size="small"
                                                    variant={pageItem.type === 'system' ? 'filled' : 'outlined'}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={pageItem.isPublished ? 'Published' : 'Draft'}
                                                    color={pageItem.isPublished ? 'success' : 'default'}
                                                    size="small"
                                                    icon={pageItem.isPublished ? <Visibility /> : <VisibilityOff />}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                {new Date(pageItem.updatedAt).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>
                                                <Box display="flex" gap={1}>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => navigate(`/admin/pages/edit/${pageItem.slug}`)}
                                                        title="Edit"
                                                    >
                                                        <Edit />
                                                    </IconButton>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleTogglePublish(pageItem)}
                                                        title={pageItem.isPublished ? 'Unpublish' : 'Publish'}
                                                    >
                                                        {pageItem.isPublished ? <VisibilityOff /> : <Visibility />}
                                                    </IconButton>
                                                    {pageItem.type !== 'system' && (
                                                        <>
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => handleDuplicate(pageItem)}
                                                                title="Duplicate"
                                                            >
                                                                <ContentCopy />
                                                            </IconButton>
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => setDeleteDialog({ open: true, page: pageItem })}
                                                                title="Delete"
                                                                color="error"
                                                            >
                                                                <Delete />
                                                            </IconButton>
                                                        </>
                                                    )}
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                    ))
                            )}
                        </TableBody>
                    </Table>
                    <TablePagination
                        component="div"
                        count={filteredPages.length}
                        page={page - 1}
                        onPageChange={(e, newPage) => setPage(newPage + 1)}
                        rowsPerPage={rowsPerPage}
                        onRowsPerPageChange={(e) => {
                            setRowsPerPage(parseInt(e.target.value, 10));
                            setPage(1);
                        }}
                        rowsPerPageOptions={[10, 25, 50, 100]}
                    />
                </CardContent>
            </Card>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, page: null })}>
                <DialogTitle>Delete Page</DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to delete "{deleteDialog.page?.title}"? This action cannot be undone.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialog({ open: false, page: null })}>Cancel</Button>
                    <Button onClick={handleDelete} color="error" variant="contained">
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default AllPages;
