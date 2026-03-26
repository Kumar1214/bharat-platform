import React, { useState, useEffect } from 'react';
import {
    Box,
    Button,
    Card,
    CardContent,
    Grid,
    TextField,
    Typography,
    IconButton,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Switch,
    FormControlLabel,
    Tabs,
    Tab,
    Paper,
    Divider,
    Alert
} from '@mui/material';
import {
    Add,
    Delete,
    DragIndicator,
    Save,
    Preview,
    ArrowBack,
    Phone,
    Tablet,
    Computer
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';

// Widget Types for Indian Market
const WIDGET_TYPES = [
    { value: 'hero', label: 'Hero Banner', icon: '🎯' },
    { value: 'text', label: 'Text Block', icon: '📝' },
    { value: 'image', label: 'Image', icon: '🖼️' },
    { value: 'gallery', label: 'Image Gallery', icon: '🎨' },
    { value: 'video', label: 'Video Embed', icon: '🎥' },
    { value: 'cta', label: 'Call to Action', icon: '📣' },
    { value: 'features', label: 'Features Grid', icon: '⭐' },
    { value: 'testimonials', label: 'Testimonials', icon: '💬' },
    { value: 'pricing', label: 'Pricing Table', icon: '💰' },
    { value: 'faq', label: 'FAQ Accordion', icon: '❓' },
    { value: 'contact', label: 'Contact Form', icon: '📧' },
    { value: 'map', label: 'Google Maps', icon: '🗺️' },
    { value: 'countdown', label: 'Countdown Timer', icon: '⏰' },
    { value: 'stats', label: 'Statistics Counter', icon: '📊' },
    { value: 'team', label: 'Team Members', icon: '👥' },
    { value: 'blog', label: 'Blog Posts', icon: '📰' },
    { value: 'products', label: 'Product Showcase', icon: '🛍️' },
    { value: 'newsletter', label: 'Newsletter', icon: '📧' },
    { value: 'social', label: 'Social Links', icon: '🌐' },
    { value: 'spacer', label: 'Spacer', icon: '↔️' },
    { value: 'divider', label: 'Divider', icon: '➖' },
    { value: 'custom', label: 'Custom HTML', icon: '💻' }
];

const PageBuilder = () => {
    const navigate = useNavigate();
    const { slug } = useParams();
    const isEdit = Boolean(slug);

    const [page, setPage] = useState({
        slug: '',
        title: '',
        metaTitle: '',
        metaDescription: '',
        sections: [],
        isPublished: false
    });

    const [selectedSectionId, setSelectedSectionId] = useState(null);
    const [previewMode, setPreviewMode] = useState('desktop'); // desktop, tablet, mobile
    const [activeTab, setActiveTab] = useState(0); // 0: Build, 1: Settings, 2: SEO
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    useEffect(() => {
        if (isEdit) {
            fetchPage();
        }
    }, [slug]);

    const handleSectionClick = (id) => {
        setSelectedSectionId(id);
        setActiveTab(0); // Switch to Build tab to see edit fields
    };

    const fetchPage = async () => {
        try {
            const res = await fetch(`/api/pages/${slug}`, {
                credentials: 'include'
            });
            const data = await res.json();
            setPage(data);
        } catch (error) {
            setError('Failed to load page');
        }
    };

    const handleSave = async () => {
        setSaving(true);
        setError(null);
        setSuccess(null);

        try {
            const url = isEdit ? `/api/pages/${slug}` : '/api/pages';
            const method = isEdit ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify(page)
            });

            const data = await res.json();

            if (res.ok) {
                setSuccess('Page saved successfully!');
                if (!isEdit) {
                    navigate(`/admin/pages/edit/${page.slug}`);
                }
            } else {
                setError(data.error || 'Failed to save page');
            }
        } catch (error) {
            setError('Failed to save page');
        } finally {
            setSaving(false);
        }
    };

    const addSection = (type) => {
        const newSection = {
            id: `section-${Date.now()}`,
            type,
            order: page.sections.length,
            config: getDefaultConfig(type),
            content: getDefaultContent(type)
        };

        setPage({
            ...page,
            sections: [...page.sections, newSection]
        });
    };

    const updateSection = (sectionId, updates) => {
        setPage({
            ...page,
            sections: page.sections.map(section =>
                section.id === sectionId ? { ...section, ...updates } : section
            )
        });
    };

    const deleteSection = (sectionId) => {
        setPage({
            ...page,
            sections: page.sections.filter(section => section.id !== sectionId)
        });
    };

    const onDragEnd = (result) => {
        if (!result.destination) return;

        const items = Array.from(page.sections);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);

        // Update order property
        const updatedItems = items.map((item, index) => ({
            ...item,
            order: index
        }));

        setPage({ ...page, sections: updatedItems });
    };

    const getDefaultConfig = (type) => {
        const defaults = {
            hero: { height: '600px', overlay: true, overlayOpacity: 0.5 },
            text: { fontSize: '16px', textAlign: 'left', padding: '20px' },
            image: { width: '100%', height: 'auto', alt: '' },
            gallery: { columns: 3, gap: '10px' },
            video: { width: '100%', height: '400px', autoplay: false },
            cta: { buttonText: 'Get Started', buttonColor: '#1976d2' },
            features: { columns: 3, iconSize: '48px' },
            testimonials: { layout: 'carousel', autoplay: true },
            pricing: { columns: 3, highlight: 1 },
            faq: { defaultOpen: 0 },
            contact: { fields: ['name', 'email', 'message'] },
            map: { zoom: 15, height: '400px' },
            countdown: { targetDate: new Date().toISOString() },
            stats: { columns: 4, animateOnScroll: true },
            team: { columns: 4, showSocial: true },
            blog: { limit: 6, layout: 'grid' },
            products: { limit: 8, showPrice: true },
            newsletter: { backgroundColor: '#F3F4F6' },
            social: { iconColor: '#1F5B6B' },
            spacer: { height: '50px', backgroundColor: 'transparent' },
            divider: { thickness: '1px', style: 'solid', color: '#E5E7EB', margin: '40px' },
            custom: { html: '' }
        };
        return defaults[type] || {};
    };

    const getDefaultContent = (type) => {
        const defaults = {
            hero: {
                heading: 'Welcome to Bharat',
                subheading: 'Ancient Wisdom for Modern Living',
                backgroundImage: '',
                ctaText: 'Explore Now',
                ctaLink: '#'
            },
            text: {
                content: '<p>Add your content here...</p>'
            },
            image: {
                src: '',
                caption: ''
            },
            gallery: {
                images: []
            },
            video: {
                url: '',
                title: ''
            },
            cta: {
                heading: 'Ready to Get Started?',
                description: 'Join thousands of users already using Bharat',
                buttonText: 'Sign Up Now',
                buttonLink: '/register'
            },
            features: {
                items: [
                    { icon: '⭐', title: 'Feature 1', description: 'Description here' },
                    { icon: '🚀', title: 'Feature 2', description: 'Description here' },
                    { icon: '💡', title: 'Feature 3', description: 'Description here' }
                ]
            },
            testimonials: {
                items: [
                    { name: 'User 1', role: 'Customer', text: 'Great service!', avatar: '' }
                ]
            },
            pricing: {
                plans: [
                    { name: 'Basic', price: '₹999', features: ['Feature 1', 'Feature 2'], cta: 'Choose Plan' }
                ]
            },
            faq: {
                items: [
                    { question: 'Question 1?', answer: 'Answer 1' }
                ]
            },
            contact: {
                heading: 'Get in Touch',
                submitText: 'Send Message',
                successMessage: 'Thank you! We will get back to you soon.'
            },
            map: {
                address: '',
                lat: 28.6139,
                lng: 77.2090
            },
            countdown: {
                heading: 'Coming Soon',
                targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
            },
            stats: {
                items: [
                    { value: '10000+', label: 'Users' },
                    { value: '500+', label: 'Courses' },
                    { value: '50+', label: 'Instructors' },
                    { value: '4.8', label: 'Rating' }
                ]
            },
            team: {
                members: []
            },
            blog: {
                category: 'all'
            },
            products: {
                category: 'all'
            },
            custom: {
                html: '<!-- Add your custom HTML here -->'
            },
            newsletter: {
                heading: 'Stay Updated',
                subheading: 'Subscribe to our newsletter for latest updates and offers.',
                buttonText: 'Subscribe'
            },
            social: {
                heading: 'Follow Us',
                links: [
                    { icon: 'Facebook', url: 'https://facebook.com' },
                    { icon: 'Twitter', url: 'https://twitter.com' },
                    { icon: 'Instagram', url: 'https://instagram.com' }
                ]
            },
            spacer: {
                height: '50px'
            },
            divider: {
                thickness: '1px'
            }
        };
        return defaults[type] || {};
    };

    const renderEditFields = (section) => {
        if (!section) return null;

        const updateData = (field, value, isConfig = false) => {
            const key = isConfig ? 'config' : 'content';
            const updatedSection = {
                ...section,
                [key]: { ...section[key], [field]: value }
            };
            updateSection(section.id, updatedSection);
        };

        switch (section.type) {
            case 'hero':
                return (
                    <Box display="flex" flexDirection="column" gap={2}>
                        <TextField label="Heading" fullWidth size="small" value={section.content.heading} onChange={(e) => updateData('heading', e.target.value)} />
                        <TextField label="Subheading" fullWidth size="small" multiline rows={2} value={section.content.subheading} onChange={(e) => updateData('subheading', e.target.value)} />
                        <TextField label="Button Text" fullWidth size="small" value={section.content.ctaText} onChange={(e) => updateData('ctaText', e.target.value)} />
                        <TextField label="Button Link" fullWidth size="small" value={section.content.ctaLink} onChange={(e) => updateData('ctaLink', e.target.value)} />
                        <TextField label="BG Image URL" fullWidth size="small" value={section.content.backgroundImage} onChange={(e) => updateData('backgroundImage', e.target.value)} />
                    </Box>
                );
            case 'text':
                return (
                    <Box display="flex" flexDirection="column" gap={2}>
                        <TextField label="HTML Content" fullWidth multiline rows={10} size="small" value={section.content.content} onChange={(e) => updateData('content', e.target.value)} />
                        <TextField label="Font Size" fullWidth size="small" value={section.config.fontSize} onChange={(e) => updateData('fontSize', e.target.value, true)} />
                    </Box>
                );
            case 'cta':
                return (
                    <Box display="flex" flexDirection="column" gap={2}>
                        <TextField label="Title" fullWidth size="small" value={section.content.heading} onChange={(e) => updateData('heading', e.target.value)} />
                        <TextField label="Description" fullWidth size="small" multiline rows={2} value={section.content.description} onChange={(e) => updateData('description', e.target.value)} />
                        <TextField label="Button Text" fullWidth size="small" value={section.content.buttonText} onChange={(e) => updateData('buttonText', e.target.value)} />
                        <TextField label="Button Link" fullWidth size="small" value={section.content.buttonLink} onChange={(e) => updateData('buttonLink', e.target.value)} />
                        <TextField label="Button Color" fullWidth size="small" value={section.config.buttonColor} onChange={(e) => updateData('buttonColor', e.target.value, true)} />
                    </Box>
                );
            case 'features':
                return (
                    <Box display="flex" flexDirection="column" gap={2}>
                        <Typography variant="caption">Manage Feature Items</Typography>
                        {section.content.items?.map((item, idx) => (
                            <Paper key={idx} sx={{ p: 1, mb: 1, bgcolor: '#f9f9f9' }}>
                                <TextField label="Icon" fullWidth size="small" value={item.icon} onChange={(e) => {
                                    const newItems = [...section.content.items];
                                    newItems[idx].icon = e.target.value;
                                    updateData('items', newItems);
                                }} sx={{ mb: 1 }} />
                                <TextField label="Title" fullWidth size="small" value={item.title} onChange={(e) => {
                                    const newItems = [...section.content.items];
                                    newItems[idx].title = e.target.value;
                                    updateData('items', newItems);
                                }} />
                            </Paper>
                        ))}
                    </Box>
                );
            case 'spacer':
                return (
                    <Box display="flex" flexDirection="column" gap={2}>
                        <TextField label="Height (px)" fullWidth size="small" value={section.config.height} onChange={(e) => updateData('height', e.target.value, true)} />
                        <TextField label="Background Color" fullWidth size="small" value={section.config.backgroundColor} onChange={(e) => updateData('backgroundColor', e.target.value, true)} />
                    </Box>
                );
            case 'divider':
                return (
                    <Box display="flex" flexDirection="column" gap={2}>
                        <TextField label="Thickness" fullWidth size="small" value={section.config.thickness} onChange={(e) => updateData('thickness', e.target.value, true)} />
                        <TextField label="Color" fullWidth size="small" value={section.config.color} onChange={(e) => updateData('color', e.target.value, true)} />
                        <TextField label="Margin (px)" fullWidth size="small" value={section.config.margin} onChange={(e) => updateData('margin', e.target.value, true)} />
                    </Box>
                );
            case 'video':
                return (
                    <Box display="flex" flexDirection="column" gap={2}>
                        <TextField label="Video URL (Embed)" fullWidth size="small" value={section.content.videoUrl} onChange={(e) => updateData('videoUrl', e.target.value)} />
                    </Box>
                );
            case 'newsletter':
                return (
                    <Box display="flex" flexDirection="column" gap={2}>
                        <TextField label="Heading" fullWidth size="small" value={section.content.heading} onChange={(e) => updateData('heading', e.target.value)} />
                        <TextField label="Subheading" fullWidth size="small" value={section.content.subheading} onChange={(e) => updateData('subheading', e.target.value)} />
                        <TextField label="Button Text" fullWidth size="small" value={section.content.buttonText} onChange={(e) => updateData('buttonText', e.target.value)} />
                    </Box>
                );
            case 'social':
                return (
                    <Box display="flex" flexDirection="column" gap={2}>
                        <TextField label="Heading" fullWidth size="small" value={section.content.heading} onChange={(e) => updateData('heading', e.target.value)} />
                        <Typography variant="caption">Manage Social Links</Typography>
                        {section.content.links?.map((link, idx) => (
                            <Paper key={idx} sx={{ p: 1, mb: 1, bgcolor: '#f9f9f9', display: 'flex', flexDirection: 'column', gap: 1 }}>
                                <TextField label="Icon Name" fullWidth size="small" value={link.icon} onChange={(e) => {
                                    const newLinks = [...section.content.links];
                                    newLinks[idx].icon = e.target.value;
                                    updateData('links', newLinks);
                                }} />
                                <TextField label="URL" fullWidth size="small" value={link.url} onChange={(e) => {
                                    const newLinks = [...section.content.links];
                                    newLinks[idx].url = e.target.value;
                                    updateData('links', newLinks);
                                }} />
                            </Paper>
                        ))}
                    </Box>
                );
            default:
                return (
                    <Box>
                        <Typography variant="caption">Editing for {section.type} is simplified in this version.</Typography>
                        <Alert severity="info" sx={{ mt: 1 }}>Basic configuration available.</Alert>
                    </Box>
                );
        }
    };

    const getPreviewWidth = () => {
        switch (previewMode) {
            case 'mobile': return '375px';
            case 'tablet': return '768px';
            default: return '100%';
        }
    };

    return (
        <Box>
            {/* Header */}
            <Box display="flex" justifyContent="space-between" alignItems="center" p={2} bgcolor="white" borderBottom="1px solid #e0e0e0">
                <Box display="flex" alignItems="center" gap={2}>
                    <IconButton onClick={() => navigate('/admin/pages')}>
                        <ArrowBack />
                    </IconButton>
                    <Typography variant="h6">
                        {isEdit ? `Edit: ${page.title}` : 'Create New Page'}
                    </Typography>
                </Box>

                <Box display="flex" gap={2} alignItems="center">
                    {/* Preview Mode Selector */}
                    <Box display="flex" gap={1}>
                        <IconButton
                            color={previewMode === 'desktop' ? 'primary' : 'default'}
                            onClick={() => setPreviewMode('desktop')}
                        >
                            <Computer />
                        </IconButton>
                        <IconButton
                            color={previewMode === 'tablet' ? 'primary' : 'default'}
                            onClick={() => setPreviewMode('tablet')}
                        >
                            <Tablet />
                        </IconButton>
                        <IconButton
                            color={previewMode === 'mobile' ? 'primary' : 'default'}
                            onClick={() => setPreviewMode('mobile')}
                        >
                            <Phone />
                        </IconButton>
                    </Box>

                    <FormControlLabel
                        control={
                            <Switch
                                checked={page.isPublished}
                                onChange={(e) => setPage({ ...page, isPublished: e.target.checked })}
                            />
                        }
                        label="Published"
                    />

                    <Button
                        variant="outlined"
                        startIcon={<Preview />}
                        onClick={() => window.open(`/${page.slug}`, '_blank')}
                        disabled={!page.slug}
                    >
                        Preview
                    </Button>

                    <Button
                        variant="contained"
                        startIcon={<Save />}
                        onClick={handleSave}
                        disabled={saving || !page.title || !page.slug}
                    >
                        {saving ? 'Saving...' : 'Save'}
                    </Button>
                </Box>
            </Box>

            {error && (
                <Alert severity="error" onClose={() => setError(null)} sx={{ m: 2 }}>
                    {error}
                </Alert>
            )}

            {success && (
                <Alert severity="success" onClose={() => setSuccess(null)} sx={{ m: 2 }}>
                    {success}
                </Alert>
            )}

            {/* Main Content */}
            <Grid container sx={{ height: 'calc(100vh - 100px)' }}>
                {/* Left Sidebar - Widgets */}
                <Grid item xs={2} sx={{ borderRight: '1px solid #e0e0e0', overflowY: 'auto', bgcolor: '#f5f5f5' }}>
                    <Box p={2}>
                        <Typography variant="subtitle2" gutterBottom>
                            ADD WIDGETS
                        </Typography>
                        <Box display="flex" flexDirection="column" gap={1}>
                            {WIDGET_TYPES.map((widget) => (
                                <Button
                                    key={widget.value}
                                    variant="outlined"
                                    size="small"
                                    onClick={() => addSection(widget.value)}
                                    startIcon={<span>{widget.icon}</span>}
                                    sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
                                >
                                    {widget.label}
                                </Button>
                            ))}
                        </Box>
                    </Box>
                </Grid>

                {/* Center - Canvas */}
                <Grid item xs={7} sx={{ overflowY: 'auto', bgcolor: '#fafafa', p: 2 }}>
                    <Box
                        sx={{
                            width: getPreviewWidth(),
                            margin: '0 auto',
                            bgcolor: 'white',
                            minHeight: '100%',
                            boxShadow: '0 0 10px rgba(0,0,0,0.1)',
                            transition: 'width 0.3s'
                        }}
                    >
                        {page.sections.length === 0 ? (
                            <Box p={4} textAlign="center">
                                <Typography variant="h6" color="textSecondary">
                                    Start building your page by adding widgets from the left sidebar
                                </Typography>
                            </Box>
                        ) : (
                            <DragDropContext onDragEnd={onDragEnd}>
                                <Droppable droppableId="sections">
                                    {(provided) => (
                                        <div {...provided.droppableProps} ref={provided.innerRef}>
                                            {page.sections.map((section, index) => (
                                                <Draggable key={section.id} draggableId={section.id} index={index}>
                                                    {(provided) => (
                                                        <Box
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            onClick={() => handleSectionClick(section.id)}
                                                            sx={{
                                                                border: selectedSectionId === section.id ? '2px solid #1976d2' : '2px dashed #e0e0e0',
                                                                p: 2,
                                                                m: 1,
                                                                cursor: 'pointer',
                                                                transition: 'all 0.2s',
                                                                bgcolor: selectedSectionId === section.id ? '#f0f7ff' : 'white',
                                                                '&:hover': {
                                                                    borderColor: '#1976d2',
                                                                    bgcolor: '#f0f7ff'
                                                                }
                                                            }}
                                                        >
                                                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                                                                <Box display="flex" alignItems="center" gap={1}>
                                                                    <span {...provided.dragHandleProps}>
                                                                        <DragIndicator sx={{ cursor: 'grab' }} />
                                                                    </span>
                                                                    <Typography variant="caption" fontWeight="bold">
                                                                        {WIDGET_TYPES.find(w => w.value === section.type)?.label || section.type}
                                                                    </Typography>
                                                                </Box>
                                                                <IconButton size="small" onClick={() => deleteSection(section.id)}>
                                                                    <Delete />
                                                                </IconButton>
                                                            </Box>
                                                            <SectionPreview section={section} />
                                                        </Box>
                                                    )}
                                                </Draggable>
                                            ))}
                                            {provided.placeholder}
                                        </div>
                                    )}
                                </Droppable>
                            </DragDropContext>
                        )}
                    </Box>
                </Grid>

                {/* Right Sidebar - Settings */}
                <Grid item xs={3} sx={{ borderLeft: '1px solid #e0e0e0', overflowY: 'auto', bgcolor: 'white' }}>
                    <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
                        <Tab label="Build" />
                        <Tab label="Settings" />
                        <Tab label="SEO" />
                    </Tabs>

                    <Box p={2}>
                        {activeTab === 0 && (
                            <Box>
                                {!selectedSectionId ? (
                                    <Box textAlign="center" py={4}>
                                        <Typography variant="body2" color="textSecondary">
                                            Select a widget on the canvas to edit its content and settings.
                                        </Typography>
                                    </Box>
                                ) : (
                                    <Box display="flex" flexDirection="column" gap={3}>
                                        <Typography variant="subtitle1" fontWeight="bold">
                                            Edit {WIDGET_TYPES.find(w => w.value === page.sections.find(s => s.id === selectedSectionId)?.type)?.label}
                                        </Typography>

                                        {/* Dynamic Edit Fields Based on Widget Type */}
                                        {renderEditFields(page.sections.find(s => s.id === selectedSectionId))}

                                        <Button
                                            variant="outlined"
                                            color="error"
                                            fullWidth
                                            size="small"
                                            onClick={() => {
                                                deleteSection(selectedSectionId);
                                                setSelectedSectionId(null);
                                            }}
                                            startIcon={<Delete />}
                                        >
                                            Remove Widget
                                        </Button>
                                    </Box>
                                )}
                            </Box>
                        )}

                        {activeTab === 1 && (
                            <Box display="flex" flexDirection="column" gap={2}>
                                <TextField
                                    label="Page Title"
                                    value={page.title}
                                    onChange={(e) => setPage({ ...page, title: e.target.value })}
                                    fullWidth
                                    required
                                />
                                <TextField
                                    label="URL Slug"
                                    value={page.slug}
                                    onChange={(e) => setPage({ ...page, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                                    fullWidth
                                    required
                                    helperText={`URL: /${page.slug}`}
                                    disabled={isEdit}
                                />
                            </Box>
                        )}

                        {activeTab === 2 && (
                            <Box display="flex" flexDirection="column" gap={2}>
                                <TextField
                                    label="Meta Title"
                                    value={page.metaTitle}
                                    onChange={(e) => setPage({ ...page, metaTitle: e.target.value })}
                                    fullWidth
                                    helperText={`${page.metaTitle.length}/60 characters`}
                                />
                                <TextField
                                    label="Meta Description"
                                    value={page.metaDescription}
                                    onChange={(e) => setPage({ ...page, metaDescription: e.target.value })}
                                    fullWidth
                                    multiline
                                    rows={4}
                                    helperText={`${page.metaDescription.length}/160 characters`}
                                />
                            </Box>
                        )}
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
};

// Simple preview component (you can enhance this)
const SectionPreview = ({ section }) => {
    const renderPreview = () => {
        switch (section.type) {
            case 'hero':
                return (
                    <Box sx={{ bgcolor: '#1976d2', color: 'white', p: 4, textAlign: 'center' }}>
                        <Typography variant="h3">{section.content.heading}</Typography>
                        <Typography variant="h6">{section.content.subheading}</Typography>
                    </Box>
                );
            case 'text':
                return <div dangerouslySetInnerHTML={{ __html: section.content.content }} />;
            case 'image':
                return section.content.src ? (
                    <img src={section.content.src} alt={section.config.alt} style={{ width: '100%' }} />
                ) : (
                    <Box sx={{ bgcolor: '#f0f0f0', p: 4, textAlign: 'center' }}>
                        <Typography>No image selected</Typography>
                    </Box>
                );
            case 'spacer':
                return <Box sx={{ height: section.config.height || '20px', bgcolor: section.config.backgroundColor || '#eee' }} />;
            case 'divider':
                return <Divider sx={{ my: 2, borderWidth: section.config.thickness || 1 }} />;
            case 'video':
                return (
                    <Box sx={{ bgcolor: '#000', color: 'white', p: 4, textAlign: 'center' }}>
                        <Typography>Video: {section.content.videoUrl}</Typography>
                    </Box>
                );
            case 'newsletter':
                return (
                    <Box sx={{ bgcolor: '#f5f5f5', p: 3, textAlign: 'center', border: '1px solid #ddd' }}>
                        <Typography variant="h6">{section.content.heading}</Typography>
                        <Typography variant="body2">{section.content.subheading}</Typography>
                        <Button variant="contained" sx={{ mt: 1 }}>{section.content.buttonText}</Button>
                    </Box>
                );
            case 'social':
                return (
                    <Box sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="subtitle2">{section.content.heading}</Typography>
                        <Box display="flex" justifyContent="center" gap={1} mt={1}>
                            {section.content.links?.map((l, i) => <Box key={i} sx={{ width: 24, height: 24, bgcolor: '#ddd', borderRadius: '50%' }} />)}
                        </Box>
                    </Box>
                );
            default:
                return (
                    <Box sx={{ bgcolor: '#f0f0f0', p: 2, textAlign: 'center' }}>
                        <Typography variant="caption">{section.type} widget</Typography>
                    </Box>
                );
        }
    };

    return <Box>{renderPreview()}</Box>;
};

export default PageBuilder;
