import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { Shield, Lock, Key, AlertCircle, Check, X } from 'lucide-react';
import api from '../../../utils/api';

export default function SettingsSecurity() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorEnabled: false,
    passwordMinLength: 8,
    loginAlerts: true,
    sessionTimeout: 30,
    requireSpecialChars: true,
    passwordHistory: 5
  });

  // Fetch security settings from API
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const response = await api.get('/v1/settings/security');
        if (response.data.success) {
          const settings = response.data.data || response.data.settings;
          setSecuritySettings(prev => ({
            ...prev,
            twoFactorEnabled: settings.twoFactorEnabled || false,
            passwordMinLength: settings.passwordMinLength || 8,
            loginAlerts: settings.loginAlerts !== false,
            sessionTimeout: settings.sessionTimeout || 30,
            requireSpecialChars: settings.requireSpecialChars !== false,
            passwordHistory: settings.passwordHistory || 5
          }));
        }
      } catch (error) {
        console.error('Error fetching security settings:', error);
        // Don't show error toast on initial load - settings might not exist yet
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (field, value) => {
    setSecuritySettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await api.put('/v1/settings/security', securitySettings);
      if (response.data.success) {
        toast.success('Security settings saved successfully!');
      }
    } catch (error) {
      console.error('Error saving security settings:', error);
      toast.error(error.response?.data?.message || 'Failed to save security settings');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle2FA = async () => {
    try {
      const newStatus = !securitySettings.twoFactorEnabled;

      if (newStatus) {
        // Enable 2FA - generate secret and show QR code
        const response = await api.post('/v1/auth/2fa/enable');
        if (response.data.success) {
          // In a real implementation, show QR code here
          toast.success('2FA enabled! Please scan the QR code with your authenticator app.');
        }
      } else {
        // Disable 2FA
        const response = await api.post('/v1/auth/2fa/disable');
        if (response.data.success) {
          toast.success('2FA disabled successfully');
        }
      }

      setSecuritySettings(prev => ({ ...prev, twoFactorEnabled: newStatus }));
    } catch (error) {
      console.error('Error toggling 2FA:', error);
      toast.error('Failed to toggle 2FA');
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-xl shadow flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-[#0c2d50] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Loading security settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow">
      <div className="flex items-center gap-3 mb-2">
        <Shield className="text-[#0c2d50]" size={28} />
        <h1 className="text-2xl font-semibold">Security Settings</h1>
      </div>
      <p className="text-gray-600 mb-6">
        Configure admin login security, 2FA, and password policies.
      </p>

      <div className="space-y-6">
        {/* Two-Factor Authentication */}
        <div className="border rounded-lg p-4 bg-gray-50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <Lock className="text-blue-600" size={20} />
              <label className="font-medium">Two-Factor Authentication</label>
            </div>
            <button
              onClick={handleToggle2FA}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                securitySettings.twoFactorEnabled
                  ? 'bg-green-100 text-green-700 hover:bg-green-200'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {securitySettings.twoFactorEnabled ? (
                <span className="flex items-center gap-2"><Check size={16} /> Enabled</span>
              ) : (
                <span className="flex items-center gap-2"><Lock size={16} /> Enable 2FA</span>
              )}
            </button>
          </div>
          <p className="text-sm text-gray-600">
            Add an extra layer of security by requiring a code from your authenticator app when logging in.
          </p>
        </div>

        {/* Password Minimum Length */}
        <div className="border rounded-lg p-4">
          <div className="flex items-center gap-3 mb-3">
            <Key className="text-purple-600" size={20} />
            <label className="font-medium">Password Minimum Length</label>
          </div>
          <input
            type="number"
            value={securitySettings.passwordMinLength}
            onChange={(e) => handleChange('passwordMinLength', parseInt(e.target.value) || 8)}
            className="border w-full max-w-xs px-3 py-2 rounded-lg mt-2 focus:ring-2 focus:ring-[#0c2d50] outline-none"
            min="6"
            max="128"
          />
          <p className="text-sm text-gray-600 mt-2">
            Minimum {securitySettings.passwordMinLength} characters required for all passwords.
          </p>
        </div>

        {/* Login Alerts */}
        <div className="border rounded-lg p-4 bg-gray-50">
          <div className="flex items-center gap-3 mb-3">
            <AlertCircle className="text-orange-600" size={20} />
            <label htmlFor="loginAlerts" className="font-medium">Login Alerts</label>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="loginAlerts"
              checked={securitySettings.loginAlerts}
              onChange={(e) => handleChange('loginAlerts', e.target.checked)}
              className="w-4 h-4 text-[#0c2d50] rounded focus:ring-[#0c2d50]"
            />
            <label htmlFor="loginAlerts" className="text-sm text-gray-700">
              Send email notifications for suspicious login attempts
            </label>
          </div>
        </div>

        {/* Session Timeout */}
        <div className="border rounded-lg p-4">
          <div className="flex items-center gap-3 mb-3">
            <Lock className="text-green-600" size={20} />
            <label className="font-medium">Session Timeout (minutes)</label>
          </div>
          <input
            type="number"
            value={securitySettings.sessionTimeout}
            onChange={(e) => handleChange('sessionTimeout', parseInt(e.target.value) || 30)}
            className="border w-full max-w-xs px-3 py-2 rounded-lg mt-2 focus:ring-2 focus:ring-[#0c2d50] outline-none"
            min="5"
            max="1440"
          />
          <p className="text-sm text-gray-600 mt-2">
            Auto-logout after {securitySettings.sessionTimeout} minutes of inactivity.
          </p>
        </div>

        {/* Password Requirements */}
        <div className="border rounded-lg p-4 bg-gray-50">
          <div className="flex items-center gap-3 mb-3">
            <Key className="text-red-600" size={20} />
            <label className="font-medium">Password Requirements</label>
          </div>
          <div className="space-y-2 ml-8">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={securitySettings.requireSpecialChars}
                onChange={(e) => handleChange('requireSpecialChars', e.target.checked)}
                className="w-4 h-4 text-[#0c2d50] rounded focus:ring-[#0c2d50]"
              />
              <label className="text-sm text-gray-700">Require special characters (!@#$%^&*)</label>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="mt-6 px-6 py-3 bg-[#0c2d50] hover:bg-[#091e35] text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
      >
        {saving ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            Saving...
          </>
        ) : (
          <>
            <Check size={18} />
            Save Security Settings
          </>
        )}
      </button>
    </div>
  );
}
