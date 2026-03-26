import React from 'react';
import { FiX, FiUser, FiMail, FiPhone, FiCalendar, FiMapPin, FiGlobe, FiShield, FiBook } from "react-icons/fi";

const UserViewModal = ({ isOpen, onClose, user }) => {
  if (!isOpen || !user) return null;

  // Helper to safely get nested properties or defaults
  const getName = () => user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'N/A';
  const getEmail = () => user.email || 'N/A';
  const getMobile = () => user.mobile || 'N/A';
  const getRole = () => user.role || user.type || 'user';
  const getJoinDate = () => user.joinDate || user.createdAt ? new Date(user.joinDate || user.createdAt).toLocaleDateString() : 'N/A';
  const getAddress = () => user.address || 'N/A';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">User Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
          >
            <FiX size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Left Column: Profile Image & Basic Info */}
            <div className="flex flex-col items-center md:items-start space-y-4 md:w-1/3">
                <div className="relative">
                    <img
                        src={user.profilePicture || user.image || 'https://via.placeholder.com/150'}
                        alt={getName()}
                        className="w-32 h-32 rounded-2xl object-cover shadow-md"
                    />
                    <div className={`absolute bottom-0 right-0 w-6 h-6 rounded-full border-4 border-white ${user.status ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                </div>

                <div className="text-center md:text-left w-full">
                    <h3 className="text-xl font-bold text-gray-900 break-words">{getName()}</h3>
                    <div className="flex items-center justify-center md:justify-start gap-2 mt-1">
                        <span className="px-3 py-1 bg-blue-50 text-blue-700 text-sm font-medium rounded-full capitalize flex items-center gap-1">
                            <FiShield size={12} />
                            {getRole()}
                        </span>
                    </div>
                </div>
            </div>

            {/* Right Column: Detailed Info */}
            <div className="flex-1 space-y-6">

                {/* Contact Info */}
                <div>
                    <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Contact Information</h4>
                    <div className="space-y-3">
                        <div className="flex items-center gap-3 text-gray-700">
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg shrink-0">
                                <FiMail size={18} />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-xs text-gray-500">Email Address</p>
                                <p className="font-medium truncate" title={getEmail()}>{getEmail()}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 text-gray-700">
                            <div className="p-2 bg-green-50 text-green-600 rounded-lg shrink-0">
                                <FiPhone size={18} />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-xs text-gray-500">Phone Number</p>
                                <p className="font-medium truncate">{getMobile()}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 text-gray-700">
                            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg shrink-0">
                                <FiMapPin size={18} />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-xs text-gray-500">Address</p>
                                <p className="font-medium truncate" title={getAddress()}>{getAddress()}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-gray-100 my-4"></div>

                {/* Account Details */}
                <div>
                    <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Account Details</h4>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center gap-3 text-gray-700">
                            <div className="p-2 bg-orange-50 text-orange-600 rounded-lg shrink-0">
                                <FiCalendar size={18} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Joined Date</p>
                                <p className="font-medium">{getJoinDate()}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 text-gray-700">
                            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
                                <FiBook size={18} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Courses</p>
                                <p className="font-medium">{user.courses || 0}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
          </div>

           {/* Bio / About */}
           {user.bio && (
            <div className="mt-8 pt-6 border-t border-gray-100">
                <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">About User</h4>
                <div className="bg-gray-50 p-4 rounded-xl text-gray-700 text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: user.bio }}>
                </div>
            </div>
           )}

           {/* Social Profiles */}
           {user.social && Object.values(user.social).some(val => val) && (
             <div className="mt-8 pt-6 border-t border-gray-100">
                <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Social Profiles</h4>
                <div className="flex gap-3 flex-wrap">
                   {Object.entries(user.social).map(([platform, url]) => (
                     url && (
                       <a
                         key={platform}
                         href={url}
                         target="_blank"
                         rel="noopener noreferrer"
                         className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium capitalize flex items-center gap-2"
                       >
                         <FiGlobe size={14} />
                         {platform}
                       </a>
                     )
                   ))}
                </div>
             </div>
           )}

        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end">
            <button
                onClick={onClose}
                className="px-6 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors font-medium"
            >
                Close
            </button>
        </div>
      </div>
    </div>
  );
};

export default UserViewModal;
