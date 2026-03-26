import React, { useState, useEffect } from 'react';
import { Save, Eye, EyeOff, Database, Shield, AlertTriangle, CheckCircle } from 'lucide-react';
import api from '../../../services/api';
import { toast } from 'react-hot-toast';

export default function SettingsCredentials() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);
  const [credentials, setCredentials] = useState({
    // Firebase
    FIREBASE_API_KEY: '',
    FIREBASE_PROJECT_ID: '',
    FIREBASE_STORAGE_BUCKET: '',
    
    // Social OAuth
    FACEBOOK_APP_ID: '',
    FACEBOOK_APP_SECRET: '',
    GOOGLE_CLIENT_ID: '',
    GOOGLE_CLIENT_SECRET: '',
    
    // Other APIs
    GEMINI_API_KEY: '',
    GOOGLE_MAPS_API_KEY: '',
    
    // Encryption
    ENCRYPTION_KEY: ''
  });

  const [testResults, setTestResults] = useState({});

  useEffect(() => {
    fetchCredentials();
  }, []);

  const fetchCredentials = async () => {
    try {
      setLoading(true);
      const response = await api.get('/v1/admin/credentials');
      if (response.data.success) {
        // We only get masked values, so we keep existing values for editing
        setCredentials(prev => ({ ...prev }));
      }
    } catch (error) {
      console.error('Error fetching credentials:', error);
      toast.error('Failed to load credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Only save non-empty credentials
      const credentialsToSave = {};
      Object.keys(credentials).forEach(key => {
        if (credentials[key] && credentials[key].trim() !== '' && !credentials[key].includes('****')) {
          credentialsToSave[key] = credentials[key];
        }
      });

      await api.put('/v1/admin/credentials', { credentials: credentialsToSave });
      toast.success('Credentials saved securely in database!');
      
      // Fetch updated credentials
      await fetchCredentials();
    } catch (error) {
      console.error('Error saving credentials:', error);
      toast.error('Failed to save credentials');
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async (key) => {
    try {
      const response = await api.post(`/v1/admin/credentials/${key}/test`);
      setTestResults(prev => ({ ...prev, [key]: response.data }));
      toast.success(response.data.message);
    } catch (error) {
      toast.error('Test failed');
    }
  };

  const handleChange = (key, value) => {
    setCredentials(prev => ({ ...prev, [key]: value }));
  };

  const togglePasswordVisibility = () => {
    setShowPasswords(!showPasswords);
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading credentials...</div>;

  return (
    <div className="space-y-6">
      {/* Security Banner */}
      <div className="rounded-2xl p-8 text-white shadow-lg relative overflow-hidden bg-gradient-to-r from-green-700 to-teal-600">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <Shield size={32} />
            <h1 className="text-3xl font-bold">Secure Credentials Management</h1>
          </div>
          <p className="opacity-90 text-lg">All credentials are encrypted with AES-256 and stored securely in the database</p>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -mr-16 -mt-16 pointer-events-none"></div>
      </div>

      {/* Security Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
        <Database className="text-blue-600 flex-shrink-0 mt-1" size={20} />
        <div>
          <h3 className="font-semibold text-blue-900">Database Storage</h3>
          <p className="text-sm text-blue-700 mt-1">
            Credentials are stored encrypted in the database, not in .env files. This allows dynamic updates from the admin dashboard without server restarts.
          </p>
        </div>
      </div>

      {/* Note about Payment and Email settings */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
        <AlertTriangle className="text-amber-600 flex-shrink-0 mt-1" size={20} />
        <div>
          <h3 className="font-semibold text-amber-900">Centralized Settings</h3>
          <p className="text-sm text-amber-700 mt-1">
            Payment gateway and email/SMTP settings are now managed in their dedicated pages:
            <ul className="list-disc ml-5 mt-2">
              <li>Payment settings → <strong>Settings → Payment</strong></li>
              <li>Email settings → <strong>Settings → Email Notifications</strong></li>
            </ul>
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 space-y-8">
          
          {/* Firebase */}
          <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              Firebase Configuration
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {['FIREBASE_API_KEY', 'FIREBASE_PROJECT_ID', 'FIREBASE_STORAGE_BUCKET'].map(key => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{formatLabel(key)}</label>
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    value={credentials[key]}
                    onChange={(e) => handleChange(key, e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                    placeholder={`Enter ${formatLabel(key)}`}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-gray-100 my-6"></div>

          {/* Social OAuth */}
          <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              Social OAuth
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {['FACEBOOK_APP_ID', 'FACEBOOK_APP_SECRET', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'].map(key => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{formatLabel(key)}</label>
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    value={credentials[key]}
                    onChange={(e) => handleChange(key, e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                    placeholder={`Enter ${formatLabel(key)}`}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-gray-100 my-6"></div>

          {/* Other APIs */}
          <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              Other API Keys
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {['GEMINI_API_KEY', 'GOOGLE_MAPS_API_KEY', 'ENCRYPTION_KEY'].map(key => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{formatLabel(key)}</label>
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    value={credentials[key]}
                    onChange={(e) => handleChange(key, e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                    placeholder={`Enter ${formatLabel(key)}`}
                  />
                  {key === 'ENCRYPTION_KEY' && (
                    <p className="text-xs text-orange-600 mt-1 flex items-center gap-1">
                      <AlertTriangle size={12} />
                      Critical: Used for encrypting all other credentials
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
          <button
            onClick={togglePasswordVisibility}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800"
          >
            {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
            {showPasswords ? 'Hide' : 'Show'} Credentials
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium shadow-md hover:shadow-lg transition-all disabled:opacity-70"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Credentials
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function formatLabel(key) {
  return key
    .replace(/_/g, ' ')
    .split(' ')
    .map(word => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ');
}
