import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { Save, User, Lock, Trash2 } from 'lucide-react';
import FileUploader from '../../../components/FileUploader';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../utils/api';
import { mediaService } from '../../../services/api';

export default function SettingsProfile() {
  const { purgeAccount, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Initialize state from API or defaults
  const [profile, setProfile] = useState({
    fullName: '',
    email: '',
    role: '',
    avatar: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Fetch profile from API on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const response = await api.get('/v1/auth/me');
        if (response.data.success) {
          const userData = response.data.data;
          setProfile({
            fullName: userData.firstName ? `${userData.firstName} ${userData.lastName || ''}`.trim() : userData.name || '',
            email: userData.email || '',
            role: userData.role || '',
            avatar: userData.avatar || userData.profilePicture || '',
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
          });
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (field, value) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (profile.newPassword && profile.newPassword !== profile.confirmPassword) {
      toast.error("New passwords don't match!");
      return;
    }

    setSaving(true);
    try {
      // Prepare update payload
      const { currentPassword, newPassword, confirmPassword, ...profileData } = profile;

      // Split fullName for backend if needed
      const nameParts = profile.fullName.trim().split(' ');
      const updateData = {
        firstName: nameParts[0] || '',
        lastName: nameParts.slice(1).join(' ') || '',
        avatar: profile.avatar
      };

      // Update profile via API
      const profileResponse = await api.put('/v1/auth/profile', updateData);

      if (profileResponse.data.success) {
        // If password is being changed, make separate call
        if (newPassword && currentPassword) {
          const passwordResponse = await api.put('/v1/auth/change-password', {
            currentPassword,
            newPassword
          });

          if (passwordResponse.data.success) {
            toast.success('Profile and password updated successfully!');
          } else {
            toast.error('Profile updated but password change failed');
          }
        } else {
          toast.success('Profile updated successfully!');
        }

        setProfile(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (url) => {
    try {
      setProfile(prev => ({ ...prev, avatar: url }));
    } catch (error) {
      toast.error('Failed to upload avatar');
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await purgeAccount();
      toast.success('Account deleted successfully.');
      window.location.href = '/';
    } catch (error) {
      console.error("Error purging account:", error);
      toast.error(error.message || 'Failed to delete account.');
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading settings...</div>;

  return (
    <div className="space-y-6">
      {/* Header Banner with Gradient */}
      <div className="rounded-2xl p-8 text-white shadow-lg relative overflow-hidden"
        style={{
          backgroundImage: 'linear-gradient(45deg, #0c2d50 0%, #1F5B6B 100%)'
        }}
      >
        <div className="relative z-10 flex items-center gap-6">
          <div className="relative group">
            <div className="w-24 h-24 rounded-full border-4 border-white/30 overflow-hidden bg-white/10 flex items-center justify-center">
              {profile.avatar ? (
                <img src={profile.avatar} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User size={40} className="text-white/80" />
              )}
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-bold mb-1">{profile.fullName}</h1>
            <p className="opacity-90 text-lg flex items-center gap-2">
              <span className="px-3 py-0.5 rounded-full bg-white/20 text-sm font-medium border border-white/20">
                {profile.role}
              </span>
              {profile.email}
            </p>
          </div>
        </div>
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -mr-16 -mt-16 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-5 rounded-full -ml-10 -mb-10 pointer-events-none"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Col: Personal Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <User size={20} className="text-primary" />
              Personal Information
            </h3>
            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={profile.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                />
              </div>
              <div>
                <FileUploader
                  label="Profile Picture"
                  value={profile.avatar}
                  onChange={(url) => handleChange('avatar', url)}
                  accept="image/*"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Security */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <Lock size={20} className="text-primary" />
              Security
            </h3>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                <input
                  type="password"
                  value={profile.currentPassword}
                  onChange={(e) => handleChange('currentPassword', e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                />
              </div>
              <div className="border-t border-gray-100 pt-2"></div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                <input
                  type="password"
                  value={profile.newPassword}
                  onChange={(e) => handleChange('newPassword', e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  value={profile.confirmPassword}
                  onChange={(e) => handleChange('confirmPassword', e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#0c2d50] hover:bg-[#091e35] text-white rounded-xl font-medium shadow-md hover:shadow-lg transition-all disabled:opacity-70"
          >
            {saving ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Saving Changes...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Changes
              </>
            )}
          </button>

          {/* Danger Zone */}
          <div className="bg-red-50 rounded-xl border border-red-100 p-6">
            <h3 className="text-lg font-bold text-red-700 flex items-center gap-2 mb-2">
              <Lock size={18} /> Danger Zone
            </h3>
            <p className="text-xs text-gray-600 mb-4">
              Permanently delete your account and all associated data. This action cannot be undone.
            </p>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="w-full py-2 border border-red-200 text-red-600 bg-white hover:bg-red-50 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
            >
              <Trash2 size={16} />
              Delete Profile
            </button>
          </div>
        </div>

      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-in fade-in zoom-in duration-200">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Lock className="text-red-700 w-8 h-8" />
            </div>

            <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">Are you sure?</h2>
            <p className="text-gray-600 text-center mb-8">
              Deleting your profile from **Bharat World** is permanent. You will lose all your data, purchases, and access immediately.
            </p>

            <div className="space-y-3">
              <button
                onClick={handleDeleteAccount}
                disabled={isDeleting}
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Yes, Delete My Account'}
              </button>
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
                className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
