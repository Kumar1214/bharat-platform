import React, { useState, useEffect } from 'react';
import { Save, Palette, Type, Image } from 'lucide-react';
import { settingsService } from '../../../services/api';
import { toast } from 'react-hot-toast';
import FileUploader from '../../../components/FileUploader';

export default function SettingsBranding() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [branding, setBranding] = useState({
    // Colors
    primaryColor: '#1F5B6B',
    secondaryColor: '#E8DCC4',
    accentColor: '#FF6B35',
    successColor: '#10B981',
    errorColor: '#EF4444',
    warningColor: '#F59E0B',
    infoColor: '#3B82F6',
    
    // Fonts
    fontFamilyPrimary: 'Poppins',
    fontFamilySecondary: 'Inter',
    fontSizeBase: '16',
    
    // Logo
    logo: '',
    logoDark: '',
    favicon: '',
    
    // Layout
    borderRadius: '8',
    headerHeight: '64'
  });

  const fontOptions = [
    'Poppins', 'Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat',
    'Nunito', 'Source Sans Pro', 'Playfair Display', 'Merriweather'
  ];

  useEffect(() => {
    fetchBranding();
  }, []);

  const fetchBranding = async () => {
    try {
      setLoading(true);
      const response = await settingsService.getSettings('branding');
      if (response.data?.settings) {
        setBranding(prev => ({ ...prev, ...response.data.settings }));
      }
    } catch (error) {
      console.error('Error fetching branding:', error);
      toast.error('Failed to load branding settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await settingsService.updateSettings('branding', branding);
      toast.success('Branding settings saved successfully!');
      // Trigger theme update
      window.dispatchEvent(new CustomEvent('theme-updated', { detail: branding }));
    } catch (error) {
      console.error('Error saving branding:', error);
      toast.error('Failed to save branding settings');
    } finally {
      setSaving(false);
    }
  };

  const handleColorChange = (field, value) => {
    setBranding(prev => ({ ...prev, [field]: value }));
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading branding settings...</div>;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl p-8 text-white shadow-lg relative overflow-hidden"
        style={{ backgroundImage: `linear-gradient(45deg, ${branding.primaryColor} 0%, ${branding.secondaryColor} 100%)` }}
      >
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <Palette size={32} />
            <h1 className="text-3xl font-bold">Branding & Theme</h1>
          </div>
          <p className="opacity-90 text-lg">Customize colors, fonts, and logo across your entire platform</p>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -mr-16 -mt-16 pointer-events-none"></div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 space-y-8">
          
          {/* Logo Configuration */}
          <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Image size={20} className="text-primary" />
              Logo Configuration
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Primary Logo</label>
                <FileUploader
                  value={branding.logo}
                  onChange={(url) => setBranding(prev => ({ ...prev, logo: url }))}
                  accept="image/*"
                />
                {branding.logo && (
                  <div className="mt-2 p-2 border rounded-lg">
                    <img src={branding.logo} alt="Logo preview" className="h-12 object-contain" />
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Dark Mode Logo (Optional)</label>
                <FileUploader
                  value={branding.logoDark}
                  onChange={(url) => setBranding(prev => ({ ...prev, logoDark: url }))}
                  accept="image/*"
                />
                {branding.logoDark && (
                  <div className="mt-2 p-2 border rounded-lg bg-gray-900">
                    <img src={branding.logoDark} alt="Dark logo preview" className="h-12 object-contain" />
                  </div>
                )}
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Favicon</label>
              <FileUploader
                value={branding.favicon}
                onChange={(url) => setBranding(prev => ({ ...prev, favicon: url }))}
                accept="image/*"
              />
              {branding.favicon && (
                <div className="mt-2 p-2 border rounded-lg">
                  <img src={branding.favicon} alt="Favicon preview" className="h-8 w-8 object-contain" />
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-gray-100 my-6"></div>

          {/* Color Palette */}
          <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Palette size={20} className="text-primary" />
              Color Palette
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { field: 'primaryColor', label: 'Primary Color', desc: 'Main brand color (buttons, links)' },
                { field: 'secondaryColor', label: 'Secondary Color', desc: 'Supporting brand color' },
                { field: 'accentColor', label: 'Accent Color', desc: 'Highlights and CTAs' },
                { field: 'successColor', label: 'Success Color', desc: 'Success states' },
                { field: 'errorColor', label: 'Error Color', desc: 'Error states' },
                { field: 'warningColor', label: 'Warning Color', desc: 'Warning states' },
                { field: 'infoColor', label: 'Info Color', desc: 'Information states' }
              ].map(({ field, label, desc }) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={branding[field]}
                      onChange={(e) => handleColorChange(field, e.target.value)}
                      className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={branding[field]}
                      onChange={(e) => handleColorChange(field, e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{desc}</p>
                  <div 
                    className="mt-2 h-8 rounded border"
                    style={{ backgroundColor: branding[field] }}
                  ></div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-gray-100 my-6"></div>

          {/* Typography */}
          <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Type size={20} className="text-primary" />
              Typography
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Primary Font</label>
                <select
                  value={branding.fontFamilyPrimary}
                  onChange={(e) => setBranding(prev => ({ ...prev, fontFamilyPrimary: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                >
                  {fontOptions.map(font => (
                    <option key={font} value={font} style={{ fontFamily: font }}>{font}</option>
                  ))}
                </select>
                <p className="text-sm mt-2" style={{ fontFamily: branding.fontFamilyPrimary }}>
                  The quick brown fox jumps over the lazy dog
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Secondary Font</label>
                <select
                  value={branding.fontFamilySecondary}
                  onChange={(e) => setBranding(prev => ({ ...prev, fontFamilySecondary: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                >
                  {fontOptions.map(font => (
                    <option key={font} value={font} style={{ fontFamily: font }}>{font}</option>
                  ))}
                </select>
                <p className="text-sm mt-2" style={{ fontFamily: branding.fontFamilySecondary }}>
                  The quick brown fox jumps over the lazy dog
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Base Font Size (px)</label>
                <input
                  type="number"
                  value={branding.fontSizeBase}
                  onChange={(e) => setBranding(prev => ({ ...prev, fontSizeBase: e.target.value }))}
                  min="12"
                  max="20"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 my-6"></div>

          {/* Layout Settings */}
          <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Layout</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Border Radius (px)</label>
                <input
                  type="number"
                  value={branding.borderRadius}
                  onChange={(e) => setBranding(prev => ({ ...prev, borderRadius: e.target.value }))}
                  min="0"
                  max="20"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                />
                <div className="mt-2 flex gap-2">
                  <div className="w-12 h-12 border" style={{ borderRadius: `${branding.borderRadius}px` }}></div>
                  <span className="text-xs text-gray-500 self-center">Preview</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Header Height (px)</label>
                <input
                  type="number"
                  value={branding.headerHeight}
                  onChange={(e) => setBranding(prev => ({ ...prev, headerHeight: e.target.value }))}
                  min="48"
                  max="128"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                />
              </div>
            </div>
          </div>

        </div>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
          <button
            onClick={() => setBranding({
              primaryColor: '#1F5B6B',
              secondaryColor: '#E8DCC4',
              accentColor: '#FF6B35',
              successColor: '#10B981',
              errorColor: '#EF4444',
              warningColor: '#F59E0B',
              infoColor: '#3B82F6',
              fontFamilyPrimary: 'Poppins',
              fontFamilySecondary: 'Inter',
              fontSizeBase: '16',
              borderRadius: '8',
              headerHeight: '64'
            })}
            className="text-sm text-gray-600 hover:text-gray-800"
          >
            Reset to Defaults
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium shadow-md hover:shadow-lg transition-all disabled:opacity-70"
            style={{ backgroundColor: branding.primaryColor }}
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Branding
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
