import { useState, useEffect } from "react";
import { FiEdit, FiTrash2, FiPlus } from "react-icons/fi";
import { contentService } from '../../../services/api';
import toast from 'react-hot-toast';
import { useData } from '../../../context/useData';

export default function Brands() {
  const [search, setSearch] = useState("");
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(false);
  const { refreshBrands } = useData();

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    setLoading(true);
    try {
      const response = await contentService.getBrands();
      if (response.data.success) {
        setBrands(response.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch brands", error);
      toast.error("Failed to fetch brands");
    } finally {
      setLoading(false);
    }
  };

  // Add/Edit
  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);

  const saveBrand = async () => {
    try {
      if (!editData.name) {
        toast.error("Brand name is required");
        return;
      }

      if (editData.id) {
        await contentService.updateBrand(editData.id, editData);
        toast.success("Brand updated");
      } else {
        await contentService.createBrand(editData);
        toast.success(editData.id ? "Brand updated" : "Brand created");
        fetchBrands();
        if (refreshBrands) refreshBrands(); // Update global context
        setModalOpen(false);
      }
    } catch (error) {
      console.error("Save error:", error);
      toast.error(error.response?.data?.message || "Failed to save brand");
    }
  };

  // Delete
  const [deleteId, setDeleteId] = useState(null);

  return (
    <div className="bg-white rounded-xl p-6 shadow">
      <div className="flex justify-between mb-4">
        <h2 className="text-xl font-semibold">Brands</h2>

        <button
          onClick={() => {
            setEditData({ name: "", description: "", logo: "" });
            setModalOpen(true);
          }}
          className="px-4 py-2 bg-[#0c2d50] text-white rounded flex gap-2 items-center"
        >
          <FiPlus /> Add Brand
        </button>
      </div>

      {/* Search */}
      <div className="flex justify-between items-center mb-4">
        <div></div>
        <input
          type="text"
          placeholder="Search..."
          className="border px-3 py-1 rounded"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="text-center py-10">Loading...</div>
      ) : (
        /* Table */
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="p-3">#</th>
              <th className="p-3">Logo</th>
              <th className="p-3">Brand Name</th>
              <th className="p-3">Description</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>

          <tbody>
            {brands.length > 0 ? (
              brands
                .filter((b) => b.name.toLowerCase().includes(search.toLowerCase()))
                .map((brand, i) => (
                  <tr key={brand.id} className={i % 2 === 0 ? "bg-gray-50" : ""}>
                    <td className="p-3">{i + 1}</td>

                    <td className="p-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-full overflow-hidden">
                        {brand.logo ? <img src={brand.logo} alt={brand.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-500 text-xs">No Img</div>}
                      </div>
                    </td>

                    <td className="p-3 font-medium">{brand.name}</td>
                    <td className="p-3 text-sm text-gray-600 truncate max-w-xs">{brand.description}</td>

                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          brand.isActive
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {brand.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="p-3 flex gap-3">
                      <button
                        onClick={() => {
                          setEditData(brand);
                          setModalOpen(true);
                        }}
                        className="text-blue-600"
                        title="Edit"
                      >
                        <FiEdit />
                      </button>

                      <button
                        onClick={async () => {
                          try {
                            await contentService.updateBrand(brand.id, {
                              isActive: !brand.isActive
                            });
                            toast.success(
                              `Brand ${!brand.isActive ? "activated" : "deactivated"}`
                            );
                            fetchBrands();
                            if (refreshBrands) refreshBrands();
                          } catch (error) {
                            toast.error("Failed to update status");
                          }
                        }}
                        className={`${
                          brand.isActive ? "text-green-600" : "text-gray-400"
                        }`}
                        title={brand.isActive ? "Deactivate" : "Activate"}
                      >
                        {brand.isActive ? "✓" : "○"}
                      </button>

                      <button
                        onClick={() => setDeleteId(brand.id)}
                        className="text-red-600"
                        title="Delete"
                      >
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                ))
            ) : (
              <tr>
                <td colSpan={6} className="p-4 text-center text-gray-500">No brands found.</td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {/* ADD / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-96">
            <h3 className="text-lg font-semibold mb-4">
              {editData.id ? "Edit Brand" : "Add Brand"}
            </h3>

            <input
              type="text"
              placeholder="Brand Name *"
              className="border w-full mb-3 px-3 py-2 rounded"
              value={editData.name}
              onChange={(e) =>
                setEditData({ ...editData, name: e.target.value })
              }
            />

            <input
              type="text"
              placeholder="Logo URL"
              className="border w-full mb-3 px-3 py-2 rounded"
              value={editData.logo}
              onChange={(e) =>
                setEditData({ ...editData, logo: e.target.value })
              }
            />

            <textarea
              placeholder="Description"
              className="border w-full mb-3 px-3 py-2 rounded h-24"
              value={editData.description}
              onChange={(e) =>
                setEditData({ ...editData, description: e.target.value })
              }
            />

            <div className="flex items-center gap-2 mb-3">
              <input
                type="checkbox"
                id="brandStatus"
                checked={editData.isActive ?? true}
                onChange={(e) =>
                  setEditData({ ...editData, isActive: e.target.checked })
                }
              />
              <label htmlFor="brandStatus" className="text-sm">
                Active
              </label>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-1 border rounded"
              >
                Cancel
              </button>
              <button
                onClick={saveBrand}
                className="px-4 py-1 bg-[#0c2d50] text-white rounded"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-72">
            <h3 className="text-lg font-semibold mb-4">Delete Brand?</h3>
            <p className="text-sm text-gray-500 mb-4">Are you sure you want to delete this brand? This action cannot be undone.</p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-1 border rounded"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    await contentService.deleteBrand(deleteId);
                    toast.success("Brand deleted");
                    fetchBrands();
                    if (refreshBrands) refreshBrands();
                  } catch (error) {
                    toast.error("Failed to delete brand");
                  }
                  setDeleteId(null);
                }}
                className="px-4 py-1 bg-red-600 text-white rounded"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}