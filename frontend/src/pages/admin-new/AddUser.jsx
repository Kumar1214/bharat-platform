import { useState } from "react";
import { userService } from "../../services/api";
import { useData } from "../../context/useData";
import { FiArrowLeft } from "react-icons/fi";
import { toast } from "react-hot-toast";
import { useNavigate, useSearchParams } from "react-router-dom";
import UserForm from "../../components/admin/UserForm";

export default function AddUser() {
  const { refreshUsers } = useData();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preSelectedRole = searchParams.get('role');

  const handleSubmit = async (userData) => {
    setLoading(true);

    try {
      // Basic validation
      // if (!userData.image) {
      //   // Optional: enforce image?
      // }

      // We need to add isVerified: true for new users
      const payload = {
          ...userData,
          isVerified: true
      };

      await userService.createUser(payload);
      toast.success("User created successfully!");
      refreshUsers();
      navigate("/admin/users/all-users");
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to create user");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/admin/users/all-users");
  };

  const initialData = {
    role: preSelectedRole || ''
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={() => navigate("/admin/users/all-users")}
            className="flex items-center gap-2 text-gray-600 hover:text-[#0c2d50] transition-colors duration-200 p-2 rounded-lg hover:bg-gray-100"
          >
            <FiArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Add New User</h1>
            <p className="text-gray-600 mt-1">
              Create a new user account with personalized settings
            </p>
          </div>
        </div>
      </div>

      <UserForm
        initialData={initialData}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isLoading={loading}
        isEdit={false}
      />
    </div>
  );
}
