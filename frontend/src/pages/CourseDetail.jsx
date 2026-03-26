import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { View, Text, StyleSheet, ScrollView, Dimensions, Modal, TouchableOpacity, Image, Platform } from 'react-native';
import { Button, Card, Icon, Divider, Badge } from '@rneui/themed';
import { useAuth } from '../context/AuthContext.jsx';
import { contentService, api } from '../services/api';
import { DataContext } from '../context/DataContext.jsx';
import EngagementBar from '../components/engagement/EngagementBar';
import { getImageUrl } from '../utils/imageHelper';
import SEO from '../components/SEO';
import toast from 'react-hot-toast';

import logo from '../assets/logo.png';

const CourseDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    // @ts-ignore
    const { user, isEnrolled } = useAuth();
    const currentUser = user;
    const { trackEngagement } = useContext(DataContext);
    const [showPreview, setShowPreview] = useState(false);

    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [enrolled, setEnrolled] = useState(false);
    const hasTrackedView = React.useRef(false);

    const screenWidth = Dimensions.get('window').width;
    const isLargeScreen = screenWidth > 768;

    const lastFetchedId = React.useRef(null);
    useEffect(() => {
        if (!id || id === 'undefined' || id === 'null') {
            navigate('/404');
            return;
        }

        const fetchCourse = async () => {
            // Only show loading skeleton if it's a new ID
            if (lastFetchedId.current !== id) {
                setLoading(true);
            }

            try {
                const response = await contentService.getCourseById(id);
                if (response.data.success && response.data.data) {
                    const data = response.data.data;
                    const parseField = (field) => {
                        if (typeof field === 'string') {
                            try {
                                const parsed = JSON.parse(field);
                                return Array.isArray(parsed) ? parsed : [];
                            } catch {
                                return [];
                            }
                        }
                        return Array.isArray(field) ? field : [];
                    };

                    data.syllabus = parseField(data.syllabus);
                    data.studyMaterial = parseField(data.studyMaterial);
                    data.includes = parseField(data.includes); // e.g. ["12.5 hours video", "Certificate"]

                    // Map API price fields to frontend expected fields
                    if (!data.salePrice && data.discountPrice !== undefined) {
                        data.salePrice = data.discountPrice;
                    }
                    if (!data.salePrice && data.price !== undefined) {
                        data.salePrice = data.price;
                    }
                    if (!data.mrp && data.price !== undefined) {
                        data.mrp = data.price;
                    }
                    // Ensure salePrice has a default value
                    if (data.salePrice === undefined || data.salePrice === null) {
                        data.salePrice = 0;
                    }

                    if (data.image && typeof data.image === 'string' && data.image.startsWith('[') && data.image.endsWith(']')) {
                        try {
                            const parsedImages = JSON.parse(data.image);
                            data.image = Array.isArray(parsedImages) && parsedImages.length > 0 ? parsedImages[0] : data.image;
                        } catch (e) { }
                    }

                    setCourse(data);
                    lastFetchedId.current = id;

                    // Check if already enrolled
                    try {
                        const enrollCheck = await api.get(`/v1/courses/${id}/is-enrolled`);
                        if (enrollCheck.data && enrollCheck.data.isEnrolled) {
                            setEnrolled(true);
                        }
                    } catch (e) {
                         console.log("Enroll check failed", e);
                         // Fallback to AuthContext check if available
                         if (user && isEnrolled && isEnrolled(id)) {
                             setEnrolled(true);
                         }
                    }

                    if (!hasTrackedView.current && data && trackEngagement) {
                        // Analytics should be a side effect, not block loading
                        trackEngagement('course', id, 'view').catch(err => console.warn('Analytics error:', err));
                        hasTrackedView.current = true;
                    }
                } else {
                    setCourse(null);
                }
            } catch (error) {
                console.error('Failed to load course:', error);
                setCourse(null);
            } finally {
                setLoading(false);
            }
        };
        fetchCourse();
    }, [id, trackEngagement, navigate]);

    const handleShare = async () => {
        try {
            if (trackEngagement) await trackEngagement('course', id, 'share');
            if (navigator.share) {
                await navigator.share({
                    title: course.title,
                    text: course.description,
                    url: window.location.href,
                });
            } else {
                navigator.clipboard.writeText(window.location.href);
                toast.success('Course link copied to clipboard!');
            }
        } catch (err) { }
    };

    const handleBookmark = async () => {
        try {
            if (trackEngagement) await trackEngagement('course', id, 'bookmark');
        } catch (err) { }
    };

    if (loading) {
        return (
            <ScrollView style={styles.container}>
                <View style={styles.skeletonContainer}>
                    {/* Header Skeleton */}
                    <View style={[styles.skeleton, { height: 40, width: '80%', marginBottom: 20 }]} />
                    <View style={[styles.skeleton, { height: 20, width: '60%', marginBottom: 40 }]} />

                    <View style={{ flexDirection: isLargeScreen ? 'row' : 'column', gap: 30 }}>
                        <View style={{ flex: 2 }}>
                            {/* Hero Section Skeleton */}
                            <View style={[styles.skeleton, { aspectRatio: 16 / 9, borderRadius: 15, marginBottom: 30 }]} />

                            {/* Description Skeleton */}
                            <View style={[styles.skeleton, { height: 20, width: '100%', marginBottom: 10 }]} />
                            <View style={[styles.skeleton, { height: 20, width: '100%', marginBottom: 10 }]} />
                            <View style={[styles.skeleton, { height: 20, width: '80%', marginBottom: 30 }]} />

                            {/* Syllabus Skeleton */}
                            <View style={[styles.skeleton, { height: 30, width: '40%', marginBottom: 20 }]} />
                            {[1, 2, 3].map(i => (
                                <View key={i} style={[styles.skeleton, { height: 60, marginBottom: 10, borderRadius: 10 }]} />
                            ))}
                        </View>

                        <View style={{ flex: 1.2 }}>
                            {/* Sidebar Skeleton */}
                            <View style={[styles.skeleton, { height: 400, borderRadius: 20 }]} />
                        </View>
                    </View>
                </View>
            </ScrollView>
        );
    }

    if (!course) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.errorText}>Course not found</Text>
            </View>
        );
    }

    const userIsEnrolled = enrolled || (isEnrolled && course ? isEnrolled(course.id) : false);

    const handleEnroll = () => {
        if (!currentUser) {
            navigate(`/login?returnUrl=/courses/${id}`);
            return;
        }
        navigate(`/course-checkout/${course.id}`);
    };

    const handleStartLearning = () => {
        navigate(`/courses/${course.id}/learn`);
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
            <SEO
                title={course.title}
                description={course.description}
                keywords={`course, ${course.title}, learn, education`}
                image={getImageUrl(course.image)}
                url={`/courses/${course.id}`}
                type="article"
            />

            <View style={[styles.grid, isLargeScreen && styles.gridLarge]}>
                {/* Main Content Column */}
                <View style={styles.mainContent}>
                    <Text style={styles.title}>{course.title}</Text>
                    <Text style={styles.description}>{course.description}</Text>

                    <View style={styles.metaRow}>
                        <View style={styles.metaCallback}>
                            <Icon name="star" type="font-awesome" color="#D97706" size={20} containerStyle={styles.iconContainer} />
                            <View>
                                <Text style={styles.metaValue}>{course.rating ? Number(course.rating).toFixed(1) : '0.0'}/5</Text>
                                <Text style={styles.metaLabel}>Rating</Text>
                            </View>
                        </View>
                        <View style={styles.metaCallback}>
                            <Icon name="clock-outline" type="material-community" color="#059669" size={20} containerStyle={styles.iconContainerGreen} />
                            <View>
                                <Text style={styles.metaValue}>{course.duration || 'N/A'}</Text>
                                <Text style={styles.metaLabel}>Duration</Text>
                            </View>
                        </View>
                    </View>

                    {/* Engagement */}
                    <View style={styles.engagementContainer}>
                        <EngagementBar
                            views={course.views || 0}
                            shares={course.shares || 0}
                            bookmarks={course.bookmarks || 0}
                            onShare={handleShare}
                            onBookmark={handleBookmark}
                        />
                    </View>
                    {/* Course Syllabus */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Course Syllabus</Text>
                        <View style={styles.syllabusContainer}>
                            {course.syllabus && course.syllabus.length > 0 ? (
                                course.syllabus.map((section, sIndex) => (
                                    <View key={section.id || sIndex} style={{ marginBottom: 20 }}>
                                        <Text style={[styles.sectionTitle, { fontSize: 18, marginBottom: 10 }]}>
                                            {section.title}
                                        </Text>
                                        <Card containerStyle={styles.cardContainer}>
                                            {section.lessons && section.lessons.length > 0 ? (
                                                section.lessons.map((lesson, lIndex) => (
                                                    <View key={lesson.id || lIndex} style={styles.syllabusItem}>
                                                        <View style={styles.syllabusLeft}>
                                                            <Text style={styles.syllabusIndex}>{lIndex + 1}</Text>
                                                            <Text style={styles.syllabusTitle}>{lesson.title}</Text>
                                                        </View>
                                                        <View style={styles.syllabusRight}>
                                                            {lesson.duration > 0 && (
                                                                <Text style={styles.syllabusDuration}>
                                                                    {Math.floor(lesson.duration / 60)}:{(lesson.duration % 60).toString().padStart(2, '0')}
                                                                </Text>
                                                            )}
                                                            {lesson.isFree && <Icon name="unlock" type="font-awesome" size={14} color="#10B981" />}
                                                            <Icon name="play-circle" type="font-awesome" size={16} color="#3B82F6" />
                                                        </View>
                                                    </View>
                                                ))
                                            ) : (
                                                <Text style={{ padding: 15, color: '#888' }}>No lessons available for this section.</Text>
                                            )}
                                        </Card>
                                    </View>
                                ))
                            ) : (
                                <Card containerStyle={styles.cardContainer}>
                                    <Text style={{ padding: 15, color: '#888' }}>Syllabus not available yet.</Text>
                                </Card>
                            )}
                        </View>
                    </View>
                </View>

                {/* Sidebar Column */}
                <View style={[styles.sidebar, isLargeScreen && styles.stickySidebar]}>
                    <Card containerStyle={styles.enrollmentCard}>
                        <TouchableOpacity onPress={() => !course.youtubeUrl && setShowPreview(true)} style={styles.previewContainer}>
                            {course.youtubeUrl ? (
                                <View style={styles.videoPlaceholder}>
                                    {/* Web-only iframe for YouTube - In strict RN verify library usage */}
                                    <iframe
                                        width="100%"
                                        height="100%"
                                        src={course.youtubeUrl}
                                        title={course.title}
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                        style={{ position: 'absolute', top: 0, left: 0 }}
                                    />
                                </View>
                            ) : (
                                <>
                                    <Image
                                        source={{ uri: getImageUrl(course.previewImage || course.image) || logo }}
                                        style={styles.previewImage}
                                        onError={(e) => {
                                            e.target.src = logo;
                                        }}
                                    />
                                    <View style={styles.playOverlay}>
                                        <Icon name="play-circle" type="font-awesome" color="white" size={64} />
                                    </View>
                                </>
                            )}
                        </TouchableOpacity>

                        <Text style={styles.price}>
                            {course.salePrice === 0 ? 'FREE' : `₹${course.salePrice || 0}`}
                            {course.mrp && course.mrp > course.salePrice && (
                                <Text style={styles.originalPrice}> ₹{course.mrp}</Text>
                            )}
                        </Text>
                        {course.mrp && course.mrp > course.salePrice && (
                            <Text style={styles.discountTag}>
                                {Math.round(((course.mrp - course.salePrice) / course.mrp) * 100)}% OFF
                            </Text>
                        )}

                        <Button
                            title={userIsEnrolled ? "Start Learning" : (course.salePrice === 0 ? 'Enroll for Free' : 'Enroll Now')}
                            buttonStyle={[styles.enrollButton, userIsEnrolled && styles.startLearningButton]}
                            onPress={userIsEnrolled ? handleStartLearning : handleEnroll}
                        />

                        <Text style={styles.includesTitle}>This course includes:</Text>
                        <View style={styles.includesList}>
                            {(course.includes && course.includes.length > 0
                                ? course.includes
                                : ['Full lifetime access', 'Access on mobile and TV', 'Certificate of completion']
                            ).map((item, idx) => (
                                <View key={idx} style={styles.includeItem}>
                                    <Icon name="check-circle" type="material" color="#10B981" size={16} />
                                    <Text style={styles.includeText}>{typeof item === 'string' ? item : item.title || item.name || String(item)}</Text>
                                </View>
                            ))}
                        </View>
                    </Card>
                </View>
            </View>

            {/* Video Preview Modal (Web Overlay) */}
            {showPreview && course.previewVideo && (
                <Modal visible={true} transparent={true} animationType="fade">
                    <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowPreview(false)}>
                        <View style={styles.modalContent}>
                            <TouchableOpacity onPress={() => setShowPreview(false)} style={styles.closeButton}>
                                <Icon name="close" type="material" color="white" size={30} />
                            </TouchableOpacity>
                            <iframe
                                width="100%"
                                height="500px"
                                src={course.previewVideo}
                                title="Course Preview"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        </View>
                    </TouchableOpacity>
                </Modal>
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    contentContainer: {
        padding: 20,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        height: 300
    },
    loadingText: {
        fontSize: 18,
        color: '#666'
    },
    errorText: {
        fontSize: 18,
        color: 'red'
    },
    grid: {
        flexDirection: 'column',
        gap: 20
    },
    gridLarge: {
        flexDirection: 'row',
    },
    mainContent: {
        flex: 2,
    },
    sidebar: {
        flex: 1,
    },
    stickySidebar: {
        // Sticky behavior is platform-dependent in RN, handled via simpler layout here
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
    },
    description: {
        fontSize: 16,
        color: '#666',
        lineHeight: 24,
        marginBottom: 20,
    },
    metaRow: {
        flexDirection: 'row',
        gap: 30,
        marginBottom: 30,
    },
    metaCallback: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    iconContainer: {
        padding: 8,
        backgroundColor: '#FEF3C7',
        borderRadius: 20,
    },
    iconContainerGreen: {
        padding: 8,
        backgroundColor: '#D1FAE5',
        borderRadius: 20,
    },
    metaValue: {
        fontWeight: 'bold',
        fontSize: 16
    },
    metaLabel: {
        fontSize: 12,
        color: '#888'
    },
    engagementContainer: {
        alignItems: 'flex-end',
        marginBottom: 20
    },
    syllabusCard: {
        borderRadius: 10,
        padding: 0,
        margin: 0
    },
    syllabusItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#eee'
    },
    syllabusLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15
    },
    syllabusTitle: {
        fontSize: 15,
        fontWeight: '500'
    },
    syllabusIndex: {
        color: '#888',
        fontWeight: 'bold'
    },
    syllabusRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10
    },
    syllabusDuration: {
        fontSize: 12,
        color: '#888'
    },
    enrollmentCard: {
        borderRadius: 10,
        padding: 20,
        margin: 0
    },
    previewContainer: {
        width: '100%',
        aspectRatio: 16 / 9,
        borderRadius: 8,
        overflow: 'hidden',
        marginBottom: 20,
        backgroundColor: '#000',
        position: 'relative'
    },
    previewImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover'
    },
    videoPlaceholder: {
        width: '100%',
        height: '100%',
    },
    playOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)'
    },
    price: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 15,
        textAlign: 'center'
    },
    originalPrice: {
        fontSize: 16,
        textDecorationLine: 'line-through',
        color: '#888',
        fontWeight: 'normal'
    },
    discountTag: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#10B981',
        backgroundColor: '#D1FAE5',
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 4,
        alignSelf: 'center',
        marginBottom: 15
    },
    enrollButton: {
        backgroundColor: '#3B82F6',
        borderRadius: 8,
        paddingVertical: 12,
        marginBottom: 20
    },
    startLearningButton: {
        backgroundColor: '#10B981',
    },
    includesTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10
    },
    includesList: {
        gap: 8
    },
    includeItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    includeText: {
        fontSize: 14,
        color: '#555'
    },

    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
    },
    modalContent: {
        width: '100%',
        maxWidth: 900,
        backgroundColor: '#000',
        borderRadius: 8,
        overflow: 'hidden',
        position: 'relative'
    },
    closeButton: {
        position: 'absolute',
        top: 10,
        right: 10,
        zIndex: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 15
    },
    skeletonContainer: {
        padding: 20
    },
    skeleton: {
        backgroundColor: '#E5E7EB',
        borderRadius: 8,
        marginBottom: 10
    },
    section: {
        marginBottom: 30,
        paddingHorizontal: 20
    },
    sectionTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 15
    },
    syllabusContainer: {
        marginTop: 10
    },
    cardContainer: {
        borderRadius: 10,
        padding: 0,
        margin: 0,
        borderWidth: 1,
        borderColor: '#E5E7EB'
    }
});

export default CourseDetail;
