import React, { useState, useRef } from 'react';
import { Upload, X, File, FileText, Video, Music } from 'lucide-react';
import { mediaService } from '../services/api';
import { getImageUrl } from '../utils/imageHelper';
import toast from 'react-hot-toast';

const FileUploader = ({ value, onChange, accept = '*', label = 'Upload File', multiple = false }) => {
    const [dragActive, setDragActive] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState(null);
    const [preview, setPreview] = useState(null);
    const fileInputRef = useRef(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFiles(e.dataTransfer.files);
        }
    };

    const handleFiles = (files) => {
        if (!files || files.length === 0) return;
        if (multiple) {
            handleMultipleFiles(files);
        } else {
            handleSingleFile(files[0]);
        }
    };

    const handleSingleFile = async (file) => {
        if (!file) return;

        setError(null);
        setUploading(true);

        // Instant local preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result);
        };
        reader.readAsDataURL(file);

        try {
            let folder = 'images';
            if (file.type.startsWith('video/')) folder = 'videos';
            else if (file.type.startsWith('audio/')) folder = 'audio';
            else if (file.type.includes('pdf') || file.type.includes('document')) folder = 'documents';

            console.log(`FileUploader: Uploading to ${folder}...`);
            const response = await mediaService.uploadFile(file, folder);

            if (response.success || response.media) {
                const url = response.media?.url || response.url || response.data?.url;
                if (url) {
                    onChange(url);
                    setPreview(null); // Clear local blob preview after success
                    toast.success('Image uploaded successfully');
                } else {
                    throw new Error('Upload succeeded but no URL was returned');
                }
            } else {
                throw new Error(response.message || response.error || 'Upload failed');
            }
        } catch (err) {
            console.error('FileUploader Error:', err);
            setError(err.message);
            setPreview(null);
            toast.error(err.message || 'Failed to upload image');
        } finally {
            setUploading(false);
        }
    };

    const handleMultipleFiles = async (files) => {
        const fileList = Array.from(files);
        setUploading(true);
        setError(null);

        const newUrls = [];
        for (const file of fileList) {
            try {
                let folder = 'images';
                if (file.type.startsWith('video/')) folder = 'videos';
                else if (file.type.startsWith('audio/')) folder = 'audio';

                const response = await mediaService.uploadFile(file, folder);
                const url = response.media?.url || response.url || response.data?.url;
                if (url) {
                    newUrls.push(url);
                }
            } catch (err) {
                console.error("Batch upload failed for one file:", err);
            }
        }

        if (newUrls.length > 0) {
            const currentFiles = Array.isArray(value) ? value : (value ? [value] : []);
            onChange([...currentFiles, ...newUrls]);
            toast.success(`Successfully uploaded ${newUrls.length} files`);
        }
        setUploading(false);
    };

    const getIcon = (url) => {
        if (!url) return <File size={24} />;

        // Handle local data URLs or blobs (instant previews during upload)
        if (url.startsWith('data:') || url.startsWith('blob:')) {
            if (url.includes('video')) {
                return (
                    <div style={{ width: '40px', height: '40px', overflow: 'hidden', borderRadius: '4px', flexShrink: 0 }}>
                        <video src={url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                );
            }
            return (
                <div style={{ width: '40px', height: '40px', overflow: 'hidden', borderRadius: '4px', flexShrink: 0 }}>
                    <img src={url} alt="Local Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
            );
        }

        // For everything else, determine if it's an image or video
        const isLikelyImage = accept.includes('image') || /\.(jpeg|jpg|gif|png|webp|svg)$/i.test(url.split('?')[0]) || url.includes('images');
        const isLikelyVideo = accept.includes('video') || /\.(mp4|webm|ogg|mov)$/i.test(url.split('?')[0]) || url.includes('videos');

        if (isLikelyImage) {
            return (
                <div style={{ width: '40px', height: '40px', overflow: 'hidden', borderRadius: '4px', flexShrink: 0 }}>
                    <img
                        src={getImageUrl(url)}
                        alt="Preview"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.parentElement.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-image text-gray-400"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>';
                        }}
                    />
                </div>
            );
        }

        if (isLikelyVideo) {
            return (
                <div style={{ width: '40px', height: '40px', overflow: 'hidden', borderRadius: '4px', flexShrink: 0 }}>
                    <video
                        src={getImageUrl(url)}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        muted
                    />
                </div>
            );
        }

        if (/\.(mp3|wav|ogg)$/i.test(url) || url.includes('audio')) return <Music size={24} />;
        return <FileText size={24} />;
    };

    const removeFile = (index) => {
        if (multiple && Array.isArray(value)) {
            const newValue = value.filter((_, i) => i !== index);
            onChange(newValue);
        } else {
            onChange('');
        }
    };

    return (
        <div className="file-uploader" style={{ marginBottom: '16px', width: '100%' }}>
            {label && <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 700, color: '#111827', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</label>}

            {/* Displaying Current Value(s) */}
            {(value || preview) && (
                <div style={{ marginBottom: '16px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    {preview && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 16px', background: '#FEF3C7', border: '2px solid #F59E0B', borderRadius: '12px', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}>
                            {getIcon(preview)}
                            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#92400E', textTransform: 'uppercase' }}>Uploading...</span>
                        </div>
                    )}
                    {(Array.isArray(value) ? value : [value]).filter(Boolean).map((url, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 16px', background: '#F9FAFB', border: '2px solid #E5E7EB', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                            {getIcon(url)}
                            <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#374151', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {url.split('/').pop()}
                                </span>
                            </div>
                            <button type="button" onClick={() => removeFile(i)} style={{ marginLeft: '4px', color: '#EF4444', background: '#FEF2F2', border: 'none', cursor: 'pointer', padding: '6px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
                                <X size={16} strokeWidth={3} />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <div
                className={`dropzone ${dragActive ? 'active' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current.click()}
                style={{
                    border: `2px dashed ${dragActive ? '#4F46E5' : '#D1D5DB'}`,
                    borderRadius: '8px',
                    padding: '24px',
                    textAlign: 'center',
                    backgroundColor: dragActive ? '#F5F7FF' : '#F9FAFB',
                    cursor: uploading ? 'wait' : 'pointer',
                    transition: 'all 0.2s ease',
                    position: 'relative'
                }}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    onChange={(e) => handleFiles(e.target.files)}
                    accept={accept}
                    multiple={multiple}
                    style={{ display: 'none' }}
                />

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    <Upload size={28} className={uploading ? 'animate-bounce' : ''} color={uploading ? '#4F46E5' : '#9CA3AF'} />
                    <div>
                        <p style={{ margin: 0, fontWeight: 500, color: '#374151' }}>
                            {uploading ? 'Uploading...' : 'Click to upload or drag and drop'}
                        </p>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: '#6B7280' }}>
                            {accept === '*' ? 'Any file type' : accept}
                        </p>
                    </div>
                </div>

                {uploading && (
                    <div style={{ position: 'absolute', bottom: 0, left: 0, height: '4px', background: '#4F46E5', width: '100%', borderRadius: '0 0 8px 8px' }} />
                )}
            </div>

            {error && <p style={{ color: '#EF4444', fontSize: '0.8rem', marginTop: '4px' }}>{error}</p>}
        </div>
    );
};

export default FileUploader;
