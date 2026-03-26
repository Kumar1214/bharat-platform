import React, { useState, useEffect, useRef } from 'react';
import { X, Code, Eye } from 'lucide-react';
import FileUploader from './FileUploader';
import RichTextEditor from './RichTextEditor';

const FormModal = ({
    isOpen,
    onClose,
    title,
    children,
    fields = [],
    initialData = {},
    onSubmit,
    isLoading = false,
    submitText = 'Submit',
    cancelText = 'Cancel'
}) => {
    const [formData, setFormData] = useState(initialData || {});
    const prevOpenRef = useRef(false);

    useEffect(() => {
        // Only reset form data when modal opens (transition from closed to open)
        if (isOpen && !prevOpenRef.current) {
            setFormData(initialData || {});
        }
        prevOpenRef.current = isOpen;
    }, [isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (onSubmit) {
            onSubmit(formData);
        }
    };

    const handleChange = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const renderField = (field) => {
        const { name, label, type, required, options, placeholder } = field;
        const value = formData[name] || '';

        const inputStyle = {
            width: '100%',
            padding: '8px 12px',
            border: '1px solid #D1D5DB',
            borderRadius: '4px',
            fontSize: '14px'
        };

        switch (type) {
            case 'textarea':
                return (
                    <textarea
                        value={value}
                        onChange={(e) => handleChange(name, e.target.value)}
                        placeholder={placeholder || label}
                        required={required}
                        style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }}
                    />
                );

            case 'select':
                return (
                    <select
                        value={value}
                        onChange={(e) => handleChange(name, e.target.value)}
                        required={required}
                        style={inputStyle}
                    >
                        <option value="">Select {label}</option>
                        {options?.map((opt, idx) => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                );

            case 'image':
            case 'file':
                return (
                    <FileUploader
                        label=""
                        value={value}
                        onChange={(url) => handleChange(name, url)}
                        accept={type === 'image' ? "image/*" : "*/*"}
                        placeholder={placeholder || `Select ${label}`}
                    />
                );

            case 'richtext':
                return <RichTextEditorField name={name} value={value} onChange={handleChange} placeholder={placeholder} shortcodes={field.shortcodes} />;

            default:
                return (
                    <input
                        type={type || 'text'}
                        value={value}
                        onChange={(e) => handleChange(name, e.target.value)}
                        placeholder={placeholder || label}
                        required={required}
                        style={inputStyle}
                    />
                );
        }
    };

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0,0,0,0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1000,
                padding: '20px'
            }}
            onClick={onClose}
        >
            <div
                className="card"
                style={{
                    width: '100%',
                    maxWidth: '800px',
                    maxHeight: 'calc(100vh - 40px)',
                    display: 'flex',
                    flexDirection: 'column',
                    padding: 0,
                    overflow: 'hidden',
                    position: 'relative'
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '20px 24px',
                    borderBottom: '1px solid #E5E7EB'
                }}>
                    <h3 style={{ margin: 0 }}>{title}</h3>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            color: '#6B7280'
                        }}
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Form Body - Scrollable */}
                <form
                    onSubmit={handleSubmit}
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        flex: 1,
                        overflow: 'hidden'
                    }}
                >
                    <div style={{
                        padding: '24px',
                        overflowY: 'auto',
                        overflowX: 'hidden',
                        display: 'grid',
                        gap: '16px'
                    }}>
                        {/* Render fields if provided */}
                        {fields && fields.map((field) => (
                            <div key={field.name} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <label style={{ fontSize: '14px', fontWeight: 500, color: '#374151' }}>
                                    {field.label}
                                    {field.required && <span style={{ color: 'red' }}> *</span>}
                                </label>
                                {renderField(field)}
                            </div>
                        ))}

                        {/* Render children if provided (for custom forms) */}
                        {children}
                    </div>

                    {/* Footer - Fixed */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: '12px',
                        padding: '16px 24px',
                        borderTop: '1px solid #E5E7EB',
                        backgroundColor: '#F9FAFB'
                    }}>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            style={{
                                padding: '8px 16px',
                                border: '1px solid #D1D5DB',
                                borderRadius: '4px',
                                background: 'white',
                                cursor: isLoading ? 'not-allowed' : 'pointer',
                                opacity: isLoading ? 0.6 : 1
                            }}
                        >
                            {cancelText}
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            style={{
                                padding: '8px 16px',
                                backgroundColor: isLoading ? '#9CA3AF' : 'var(--color-primary)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: isLoading ? 'not-allowed' : 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}
                        >
                            {isLoading && <span>⏳</span>}
                            {submitText}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// Standalone component for richtext field with HTML source toggle + shortcode picker
const RichTextEditorField = ({ name, value, onChange, placeholder, shortcodes }) => {
    const [showSource, setShowSource] = useState(false);
    const [shortcodeOpen, setShortcodeOpen] = useState(false);
    const textareaRef = useRef(null);

    const insertShortcode = (code) => {
        const tag = `{{${code}}}`;
        if (showSource && textareaRef.current) {
            const ta = textareaRef.current;
            const start = ta.selectionStart;
            const end = ta.selectionEnd;
            const newVal = (value || '').substring(0, start) + tag + (value || '').substring(end);
            onChange(name, newVal);
            setTimeout(() => { ta.focus(); ta.setSelectionRange(start + tag.length, start + tag.length); }, 50);
        } else {
            onChange(name, (value || '') + tag);
        }
        setShortcodeOpen(false);
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px', flexWrap: 'wrap', gap: '4px' }}>
                {/* Shortcode picker */}
                {shortcodes && shortcodes.length > 0 && (
                    <div style={{ position: 'relative' }}>
                        <button
                            type="button"
                            onClick={() => setShortcodeOpen(!shortcodeOpen)}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '4px',
                                padding: '4px 10px', fontSize: '12px', fontWeight: 600,
                                border: '1px solid #D1D5DB', borderRadius: '4px',
                                background: shortcodeOpen ? '#EA580C' : '#F0FDF4',
                                color: shortcodeOpen ? '#fff' : '#166534',
                                cursor: 'pointer'
                            }}
                        >
                            {'{ }'} Insert Shortcode ▾
                        </button>
                        {shortcodeOpen && (
                            <div style={{
                                position: 'absolute', top: '100%', left: 0, zIndex: 1050,
                                background: '#fff', border: '1px solid #E5E7EB', borderRadius: '8px',
                                boxShadow: '0 10px 25px rgba(0,0,0,0.15)', minWidth: '280px',
                                maxHeight: '320px', overflowY: 'auto', padding: '4px 0', marginTop: '4px'
                            }}>
                                {shortcodes.map((group, gi) => (
                                    <div key={gi}>
                                        <div style={{ padding: '6px 12px', fontSize: '11px', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #F3F4F6' }}>
                                            {group.category}
                                        </div>
                                        {group.codes.map(sc => (
                                            <button
                                                key={sc.code}
                                                type="button"
                                                onClick={() => insertShortcode(sc.code)}
                                                style={{
                                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                                    width: '100%', padding: '7px 12px', border: 'none', background: 'none',
                                                    cursor: 'pointer', fontSize: '13px', textAlign: 'left'
                                                }}
                                                onMouseEnter={e => e.target.style.background = '#F0F9FF'}
                                                onMouseLeave={e => e.target.style.background = 'none'}
                                            >
                                                <span style={{ color: '#1F2937' }}>{sc.label}</span>
                                                <span style={{ fontFamily: 'monospace', fontSize: '11px', color: '#9CA3AF', background: '#F3F4F6', padding: '1px 6px', borderRadius: '3px' }}>{'{{' + sc.code + '}}'}</span>
                                            </button>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
                {/* Source toggle */}
                <button
                    type="button"
                    onClick={() => setShowSource(!showSource)}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '4px',
                        padding: '4px 10px', fontSize: '12px', fontWeight: 500,
                        border: '1px solid #D1D5DB', borderRadius: '4px',
                        background: showSource ? '#0c2d50' : '#F9FAFB',
                        color: showSource ? '#fff' : '#374151',
                        cursor: 'pointer'
                    }}
                >
                    {showSource ? <><Eye size={12} /> Visual</> : <><Code size={12} /> HTML Source</>}
                </button>
            </div>
            {showSource ? (
                <textarea
                    ref={textareaRef}
                    value={value || ''}
                    onChange={(e) => onChange(name, e.target.value)}
                    placeholder={placeholder || 'Enter HTML content...'}
                    style={{
                        width: '100%', padding: '8px 12px', border: '1px solid #D1D5DB',
                        borderRadius: '4px', fontSize: '13px', fontFamily: 'monospace',
                        minHeight: '250px', resize: 'vertical', background: '#1e293b', color: '#e2e8f0'
                    }}
                />
            ) : (
                <RichTextEditor
                    value={value || ''}
                    onChange={(content) => onChange(name, content)}
                    placeholder={placeholder || 'Start typing...'}
                    minHeight="250px"
                />
            )}
        </div>
    );
};

export default FormModal;
