
import React, { useState, useEffect } from 'react';
import { Save, Smartphone, Globe, Wifi, Download, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import api from '../../../services/api';

export default function SettingsPWA() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [resetting, setResetting] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const [settings, setSettings] = useState({
        // App Info
        appName: 'Bharat - Ancient Wisdom',
        shortName: 'Bharat',
        description: 'Ancient Wisdom for Modern Living. Learn about Cow Science, Ayurveda, and more.',
        themeColor: '#FFB347',
        backgroundColor: '#ffffff',

        // Display Settings
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        startUrl: '/',

        // iOS Settings
        ios: {
            enabled: true,
            statusBarStyle: 'black-translucent',
            appTitle: 'Bharat'
        },

        // Offline/Caching Settings
        caching: {
            enabled: true,
            apiCacheAge: 300,
            fontCacheAge: 31536000,
            cdnCacheAge: 31536000,
            offlineFallback: true
        },

        // Install Prompt
        installPrompt: {
            enabled: true,
            autoShowDelay: 2000,
            showOnce: true
        },

        // Feature Flags
        features: {
            pushNotifications: false,
            backgroundSync: false,
            paymentRequest: false
        },

        active: true
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            setLoading(true);
            const response = await api.get('/api/pwa');
            if (response.data && response.data.data) {
                setSettings(response.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch PWA settings', error);
            setMessage({ type: 'error', text: 'Failed to load PWA settings. Using defaults.' });
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (field, value) => {
        if (field.includes('.')) {
            const [parent, child] = field.split('.');
            setSettings(prev => ({
                ...prev,
                [parent]: {
                    ...prev[parent],
                    [child]: value
                }
            }));
        } else {
            setSettings(prev => ({ ...prev, [field]: value }));
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const response = await api.put('/api/pwa', settings);
            if (response.data.success) {
                setMessage({ type: 'success', text: 'PWA settings saved successfully!' });
                // Trigger service worker update if available
                if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
                    navigator.serviceWorker.controller.postMessage({ type: 'UPDATE_SETTINGS' });
                }
            }
        } catch (error) {
            console.error('Failed to save PWA settings', error);
            setMessage({ type: 'error', text: 'Failed to save settings. Please try again.' });
        } finally {
            setSaving(false);
            // Clear message after 3 seconds
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        }
    };

    const handleReset = async () => {
        if (!confirm('Are you sure you want to reset PWA settings to defaults?')) return;

        setResetting(true);
        try {
            const response = await api.post('/api/pwa/reset');
            if (response.data.success) {
                setSettings(response.data.data);
                setMessage({ type: 'success', text: 'PWA settings reset to defaults!' });
            }
        } catch (error) {
            console.error('Failed to reset PWA settings', error);
            setMessage({ type: 'error', text: 'Failed to reset settings.' });
        } finally {
            setResetting(false);
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        }
    };

    if (loading) {
        return (
            <div className="p-6 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">PWA Settings</h1>
                    <p className="text-gray-600">Manage Progressive Web App configuration</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleReset}
                        disabled={resetting}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
                    >
                        <RefreshCw size={18} className={resetting ? 'animate-spin' : ''} />
                        Reset
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50"
                    >
                        <Save size={18} />
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>

            {/* Message */}
            {message.text && (
                <div className={`flex items-center gap-2 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                    {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                    {message.text}
                </div>
            )}

            {/* App Info */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Smartphone className="text-orange-600" size={20} />
                    <h2 className="text-lg font-semibold">App Information</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">App Name</label>
                        <input
                            type="text"
                            value={settings.appName}
                            onChange={(e) => handleChange('appName', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Short Name</label>
                        <input
                            type="text"
                            value={settings.shortName}
                            onChange={(e) => handleChange('shortName', e.target.value)}
                            maxLength={12}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">Max 12 characters</p>
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea
                            value={settings.description}
                            onChange={(e) => handleChange('description', e.target.value)}
                            rows={2}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Theme Color</label>
                        <div className="flex gap-2">
                            <input
                                type="color"
                                value={settings.themeColor}
                                onChange={(e) => handleChange('themeColor', e.target.value)}
                                className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
                            />
                            <input
                                type="text"
                                value={settings.themeColor}
                                onChange={(e) => handleChange('themeColor', e.target.value)}
                                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Background Color</label>
                        <div className="flex gap-2">
                            <input
                                type="color"
                                value={settings.backgroundColor}
                                onChange={(e) => handleChange('backgroundColor', e.target.value)}
                                className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
                            />
                            <input
                                type="text"
                                value={settings.backgroundColor}
                                onChange={(e) => handleChange('backgroundColor', e.target.value)}
                                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Display Settings */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Globe className="text-orange-600" size={20} />
                    <h2 className="text-lg font-semibold">Display Settings</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Display Mode</label>
                        <select
                            value={settings.display}
                            onChange={(e) => handleChange('display', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        >
                            <option value="standalone">Standalone (Full Screen)</option>
                            <option value="fullscreen">Fullscreen</option>
                            <option value="minimal-ui">Minimal UI</option>
                            <option value="browser">Browser</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Orientation</label>
                        <select
                            value={settings.orientation}
                            onChange={(e) => handleChange('orientation', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        >
                            <option value="portrait">Portrait</option>
                            <option value="landscape">Landscape</option>
                            <option value="any">Any</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Start URL</label>
                        <input
                            type="text"
                            value={settings.startUrl}
                            onChange={(e) => handleChange('startUrl', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Scope</label>
                        <input
                            type="text"
                            value={settings.scope}
                            onChange={(e) => handleChange('scope', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        />
                    </div>
                </div>
            </div>

            {/* iOS Settings */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Smartphone className="text-orange-600" size={20} />
                    <h2 className="text-lg font-semibold">iOS Settings</h2>
                </div>
                <div className="space-y-4">
                    <label className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            checked={settings.ios?.enabled}
                            onChange={(e) => handleChange('ios.enabled', e.target.checked)}
                            className="w-5 h-5 text-orange-600 rounded focus:ring-orange-500"
                        />
                        <span className="text-sm font-medium text-gray-700">Enable iOS PWA Support</span>
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Status Bar Style</label>
                            <select
                                value={settings.ios?.statusBarStyle}
                                onChange={(e) => handleChange('ios.statusBarStyle', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                            >
                                <option value="default">Default</option>
                                <option value="black">Black</option>
                                <option value="black-translucent">Black Translucent</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">App Title</label>
                            <input
                                type="text"
                                value={settings.ios?.appTitle}
                                onChange={(e) => handleChange('ios.appTitle', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Caching Settings */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Wifi className="text-orange-600" size={20} />
                    <h2 className="text-lg font-semibold">Caching & Offline</h2>
                </div>
                <div className="space-y-4">
                    <label className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            checked={settings.caching?.enabled}
                            onChange={(e) => handleChange('caching.enabled', e.target.checked)}
                            className="w-5 h-5 text-orange-600 rounded focus:ring-orange-500"
                        />
                        <span className="text-sm font-medium text-gray-700">Enable Offline Caching</span>
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">API Cache Age (seconds)</label>
                            <input
                                type="number"
                                value={settings.caching?.apiCacheAge}
                                onChange={(e) => handleChange('caching.apiCacheAge', parseInt(e.target.value))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                            />
                            <p className="text-xs text-gray-500 mt-1">Default: 300 seconds (5 minutes)</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Font Cache Age (seconds)</label>
                            <input
                                type="number"
                                value={settings.caching?.fontCacheAge}
                                onChange={(e) => handleChange('caching.fontCacheAge', parseInt(e.target.value))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                            />
                            <p className="text-xs text-gray-500 mt-1">Default: 31536000 (1 year)</p>
                        </div>
                    </div>
                    <label className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            checked={settings.caching?.offlineFallback}
                            onChange={(e) => handleChange('caching.offlineFallback', e.target.checked)}
                            className="w-5 h-5 text-orange-600 rounded focus:ring-orange-500"
                        />
                        <span className="text-sm font-medium text-gray-700">Show offline fallback page</span>
                    </label>
                </div>
            </div>

            {/* Install Prompt */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Download className="text-orange-600" size={20} />
                    <h2 className="text-lg font-semibold">Install Prompt</h2>
                </div>
                <div className="space-y-4">
                    <label className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            checked={settings.installPrompt?.enabled}
                            onChange={(e) => handleChange('installPrompt.enabled', e.target.checked)}
                            className="w-5 h-5 text-orange-600 rounded focus:ring-orange-500"
                        />
                        <span className="text-sm font-medium text-gray-700">Show Install Prompt</span>
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Auto Show Delay (ms)</label>
                            <input
                                type="number"
                                value={settings.installPrompt?.autoShowDelay}
                                onChange={(e) => handleChange('installPrompt.autoShowDelay', parseInt(e.target.value))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                            />
                        </div>
                        <div className="flex items-center pt-6">
                            <label className="flex items-center gap-3">
                                <input
                                    type="checkbox"
                                    checked={settings.installPrompt?.showOnce}
                                    onChange={(e) => handleChange('installPrompt.showOnce', e.target.checked)}
                                    className="w-5 h-5 text-orange-600 rounded focus:ring-orange-500"
                                />
                                <span className="text-sm font-medium text-gray-700">Show only once</span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            {/* Feature Flags */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                    <AlertCircle className="text-orange-600" size={20} />
                    <h2 className="text-lg font-semibold">Advanced Features</h2>
                </div>
                <div className="space-y-3">
                    <label className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            checked={settings.features?.pushNotifications}
                            onChange={(e) => handleChange('features.pushNotifications', e.target.checked)}
                            className="w-5 h-5 text-orange-600 rounded focus:ring-orange-500"
                        />
                        <span className="text-sm font-medium text-gray-700">Push Notifications (requires Firebase setup)</span>
                    </label>
                    <label className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            checked={settings.features?.backgroundSync}
                            onChange={(e) => handleChange('features.backgroundSync', e.target.checked)}
                            className="w-5 h-5 text-orange-600 rounded focus:ring-orange-500"
                        />
                        <span className="text-sm font-medium text-gray-700">Background Sync</span>
                    </label>
                    <label className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            checked={settings.features?.paymentRequest}
                            onChange={(e) => handleChange('features.paymentRequest', e.target.checked)}
                            className="w-5 h-5 text-orange-600 rounded focus:ring-orange-500"
                        />
                        <span className="text-sm font-medium text-gray-700">Payment Request API</span>
                    </label>
                </div>
            </div>
        </div>
    );
}
