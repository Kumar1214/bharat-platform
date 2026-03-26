import { useState, useEffect } from "react";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiGlobe,
  FiSave,
  FiX,
  FiFacebook,
  FiYoutube,
  FiTwitter,
  FiLinkedin,
} from "react-icons/fi";

export default function EditUserModal({ isOpen, onClose, user, onSave }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    mobile: '',
    role: '',
    bio: '',
    street: '',
    city: '',
    state: '',
    country: '',
    zipCode: '',
    facebook: '',
    youtube: '',
    twitter: '',
    linkedin: '',
    status: true
  });

  useEffect(() => {
    if (user) {
        // Split name if firstName/lastName not available
        let fName = user.firstName || '';
        let lName = user.lastName || '';

        if (!fName && !lName && user.name) {
            const parts = user.name.split(' ');
            fName = parts[0];
            lName = parts.slice(1).join(' ');
        }

        setFormData({
            firstName: fName,
            lastName: lName,
            email: user.email || '',
            mobile: user.mobile || '',
            role: user.role || user.type || 'user',
            bio: user.bio || '',
            street: user.address ? user.address.split(',')[0]?.trim() : (user.street || ''),
            city: user.city || '',
            state: user.state || '',
            country: user.country || '',
            zipCode: user.zipCode || '',
            facebook: user.social?.facebook || user.facebook || '',
            youtube: user.social?.youtube || user.youtube || '',
            twitter: user.social?.twitter || user.twitter || '',
            linkedin: user.social?.linkedin || user.linkedin || '',
            status: user.status === 'active' || user.status === true
        });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
        const success = await onSave({
            ...user, // preserve original fields
            ...formData, // overwrite with new data
            name: `${formData.firstName} ${formData.lastName}`.trim(),
            status: formData.status ? 'active' : 'inactive',
            address: `${formData.street}, ${formData.city}, ${formData.state}, ${formData.country}, ${formData.zipCode}`,
            social: {
              facebook: formData.facebook,
              youtube: formData.youtube,
              twitter: formData.twitter,
              linkedin: formData.linkedin
            },
        });
        if (success) {
            onClose();
        }
    } catch (error) {
        console.error("Error saving user:", error);
    } finally {
        setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden animate-scale-in my-8">

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gray-50">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <FiUser className="text-[#0c2d50]" />
            Edit User Details
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors"
          >
            <FiX size={24} className="text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[80vh] overflow-y-auto">
          <div className="p-6 space-y-8">

            {/* Personal Details */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                Personal Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                  <div className="relative">
                    <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0c2d50] focus:border-[#0c2d50]"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                  <div className="relative">
                    <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0c2d50] focus:border-[#0c2d50]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <div className="relative">
                    <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      readOnly
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Mobile</label>
                  <div className="relative">
                    <FiPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="tel"
                      name="mobile"
                      value={formData.mobile}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0c2d50] focus:border-[#0c2d50]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0c2d50] focus:border-[#0c2d50]"
                  >
                    <option value="user">User / Learner</option>
                    <option value="instructor">Instructor</option>
                    <option value="gaushala_owner">Gaushala Owner</option>
                    <option value="artist">Artist</option>
                    <option value="vendor">Vendor</option>
                    <option value="author">Author</option>
                    <option value="astrologer">Astrologer</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
              </div>

              <div className="mt-4">
                 <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                 <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    rows="3"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0c2d50] focus:border-[#0c2d50]"
                    placeholder="Brief description about the user..."
                 ></textarea>
              </div>
            </div>

            {/* Address */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200 flex items-center gap-2">
                <FiMapPin className="text-[#0c2d50]" />
                Address
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Street Address</label>
                    <input
                      type="text"
                      name="street"
                      value={formData.street}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0c2d50] focus:border-[#0c2d50]"
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0c2d50] focus:border-[#0c2d50]"
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
                    <input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0c2d50] focus:border-[#0c2d50]"
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                    <input
                      type="text"
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0c2d50] focus:border-[#0c2d50]"
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Zip Code</label>
                    <input
                      type="text"
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0c2d50] focus:border-[#0c2d50]"
                    />
                 </div>
              </div>
            </div>

            {/* Social */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200 flex items-center gap-2">
                <FiGlobe className="text-[#0c2d50]" />
                Social Profiles
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                        <FiFacebook className="text-blue-600" /> Facebook
                    </label>
                    <input
                      type="url"
                      name="facebook"
                      value={formData.facebook}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0c2d50] focus:border-[#0c2d50]"
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                        <FiYoutube className="text-red-600" /> YouTube
                    </label>
                    <input
                      type="url"
                      name="youtube"
                      value={formData.youtube}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0c2d50] focus:border-[#0c2d50]"
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                        <FiTwitter className="text-blue-400" /> Twitter
                    </label>
                    <input
                      type="url"
                      name="twitter"
                      value={formData.twitter}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0c2d50] focus:border-[#0c2d50]"
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                        <FiLinkedin className="text-blue-700" /> LinkedIn
                    </label>
                    <input
                      type="url"
                      name="linkedin"
                      value={formData.linkedin}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0c2d50] focus:border-[#0c2d50]"
                    />
                 </div>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center gap-4 pt-4 border-t border-gray-200">
               <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    name="status"
                    checked={formData.status}
                    onChange={handleChange}
                    className="sr-only peer"
                  />
                  <div className="w-12 h-6 bg-gray-300 rounded-full peer peer-checked:bg-green-500 relative transition duration-200">
                    <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-200 peer-checked:translate-x-6 shadow-sm" />
                  </div>
                  <span className="ml-3 text-gray-700 font-medium">
                    {formData.status ? "Active User" : "Inactive User"}
                  </span>
               </label>
            </div>

          </div>

          {/* Footer */}
          <div className="p-6 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 bg-[#0c2d50] text-white rounded-xl hover:bg-[#1e4d7b] transition-colors font-medium disabled:opacity-50"
            >
              <FiSave size={18} />
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
