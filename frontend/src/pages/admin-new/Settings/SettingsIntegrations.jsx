import React, { useState, useEffect } from 'react';
import { Save, Key, Globe } from 'lucide-react';
import api from '../../../utils/api';
import { toast } from 'react-hot-toast';

const SettingsIntegrations = () => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState({
        newsApiKey: '',
        // ShipRocket
        shiprocketEnabled: false,
        shiprocketEmail: '',
        shiprocketPassword: '',
        shiprocketToken: '',
        // DHL
        dhlEnabled: false,
        dhlApiKey: '',
        dhlApiSecret: '',
        dhlAccountNumber: '',
        // India Post
        indiapostEnabled: false,
        indiapostMerchantId: '',
        indiapostApiKey: ''
    });

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                // Fetch settings from API
                const res = await api.get('/v1/settings/integrations');
                if (res.data && res.data.data) {
                    const parsed = res.data.data;
                    setSettings(prev => ({
                        ...prev,
                        ...parsed
                    }));
                }
            } catch (error) {
                console.error("Failed to load integration settings", error);
            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, []);

    const handleChange = (field, value) => {
        setSettings(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await api.put('/v1/settings/integrations', {
                settings: settings
            });
            toast.success('Integration settings saved successfully!');
        } catch (error) {
            console.error('Error saving settings:', error);
            toast.error('Failed to save settings.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8">Loading settings...</div>;

    return (
        <div className="max-w-4xl">
            <div className="bg-white rounded-xl">
                <div className="p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <Globe className="text-orange-500" size={24} />
                        External Integrations
                    </h2>
                    <p className="text-gray-500 mt-1">Manage API keys and external service connections</p>
                </div>

                <div className="p-6 space-y-8">
                    {/* NewsAPI Integration */}
                    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                    <Key size={18} className="text-blue-500" />
                                    NewsAPI Integration
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    Configure your NewsAPI key to fetch live news. Get one at <a href="https://newsapi.org" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">newsapi.org</a>.
                                </p>
                            </div>
                            <div className={`px-2 py-1 rounded text-xs font-semibold ${settings.newsApiKey ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                                {settings.newsApiKey ? 'Connected' : 'Not Configured'}
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
                                <input
                                    type="text" // Use text so they can see it, or password if preferred. Usually API keys are treated like passwords.
                                    value={settings.newsApiKey}
                                    onChange={(e) => handleChange('newsApiKey', e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none font-mono text-sm"
                                    placeholder="Enter your NewsAPI Key"
                                />
                            </div>
                        </div>
                    </div>

                    {/* ShipRocket Integration */}
                    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                    <Globe size={18} className="text-blue-500" />
                                    ShipRocket Integration
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    Connect your ShipRocket account for automated shipping labels and tracking.
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className={`text-xs font-semibold px-2 py-1 rounded ${settings.shiprocketEnabled ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                                    {settings.shiprocketEnabled ? 'Active' : 'Disabled'}
                                </span>
                                <input
                                    type="checkbox"
                                    checked={settings.shiprocketEnabled}
                                    onChange={(e) => handleChange('shiprocketEnabled', e.target.checked)}
                                    className="w-5 h-5 cursor-pointer"
                                />
                            </div>
                        </div>

                        {settings.shiprocketEnabled && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email ID</label>
                                    <input
                                        type="email"
                                        value={settings.shiprocketEmail}
                                        onChange={(e) => handleChange('shiprocketEmail', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none text-sm"
                                        placeholder="ShipRocket Login Email"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                                    <input
                                        type="password"
                                        value={settings.shiprocketPassword}
                                        onChange={(e) => handleChange('shiprocketPassword', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none text-sm"
                                        placeholder="ShipRocket Login Password"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Auth Token (Optional)</label>
                                    <input
                                        type="text"
                                        value={settings.shiprocketToken}
                                        onChange={(e) => handleChange('shiprocketToken', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none font-mono text-sm"
                                        placeholder="Persistant Auth Token"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* DHL Integration */}
                    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                    <Globe size={18} className="text-yellow-600" />
                                    DHL Global Integration
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    International shipping solutions with DHL Express.
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className={`text-xs font-semibold px-2 py-1 rounded ${settings.dhlEnabled ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                                    {settings.dhlEnabled ? 'Active' : 'Disabled'}
                                </span>
                                <input
                                    type="checkbox"
                                    checked={settings.dhlEnabled}
                                    onChange={(e) => handleChange('dhlEnabled', e.target.checked)}
                                    className="w-5 h-5 cursor-pointer"
                                />
                            </div>
                        </div>

                        {settings.dhlEnabled && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
                                    <input
                                        type="text"
                                        value={settings.dhlApiKey}
                                        onChange={(e) => handleChange('dhlApiKey', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none text-sm font-mono"
                                        placeholder="DHL Developer API Key"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">API Secret</label>
                                    <input
                                        type="password"
                                        value={settings.dhlApiSecret}
                                        onChange={(e) => handleChange('dhlApiSecret', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none text-sm"
                                        placeholder="DHL API Secret"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
                                    <input
                                        type="text"
                                        value={settings.dhlAccountNumber}
                                        onChange={(e) => handleChange('dhlAccountNumber', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none text-sm font-mono"
                                        placeholder="DHL Account Number"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* India Post Integration */}
                    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                    <Globe size={18} className="text-red-500" />
                                    India Post Integration
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    National shipping services via India Post.
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className={`text-xs font-semibold px-2 py-1 rounded ${settings.indiapostEnabled ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                                    {settings.indiapostEnabled ? 'Active' : 'Disabled'}
                                </span>
                                <input
                                    type="checkbox"
                                    checked={settings.indiapostEnabled}
                                    onChange={(e) => handleChange('indiapostEnabled', e.target.checked)}
                                    className="w-5 h-5 cursor-pointer"
                                />
                            </div>
                        </div>

                        {settings.indiapostEnabled && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Merchant ID</label>
                                    <input
                                        type="text"
                                        value={settings.indiapostMerchantId}
                                        onChange={(e) => handleChange('indiapostMerchantId', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none text-sm"
                                        placeholder="India Post Merchant ID"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
                                    <input
                                        type="text"
                                        value={settings.indiapostApiKey}
                                        onChange={(e) => handleChange('indiapostApiKey', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none text-sm font-mono"
                                        placeholder="India Post API Key"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end pt-6 border-t border-gray-100">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className={`
                                flex items-center gap-2 px-6 py-3 rounded-lg text-white font-semibold shadow-md transition-all
                                ${saving ? 'bg-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 hover:shadow-lg'}
                            `}
                        >
                            <Save size={18} />
                            {saving ? 'Saving...' : 'Save Configuration'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsIntegrations;
