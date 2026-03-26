import { useState, useEffect } from "react";
import { FiEdit, FiTrash2, FiPlus, FiX } from "react-icons/fi";
import { contentService } from '../../../services/api';
import toast from 'react-hot-toast';

export default function Attributes() {
    const [search, setSearch] = useState("");
    const [attributes, setAttributes] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchAttributes();
    }, []);

    const fetchAttributes = async () => {
        setLoading(true);
        try {
            const response = await contentService.getAttributes();
            if (response.data.success) {
                setAttributes(response.data.data);
            }
        } catch (error) {
            console.error("Failed to fetch attributes", error);
            toast.error("Failed to fetch attributes");
        } finally {
            setLoading(false);
        }
    };

    // Add/Edit
    const [modalOpen, setModalOpen] = useState(false);
    const [editData, setEditData] = useState(null);
    const [newValue, setNewValue] = useState("");

    const saveAttribute = async () => {
        try {
            if (!editData.name) {
                toast.error("Attribute name is required");
                return;
            }

            const payload = {
                ...editData,
                // Ensure values is array
                values: Array.isArray(editData.values) ? editData.values : []
            };

            if (editData.id) {
                await contentService.updateAttribute(editData.id, payload);
                toast.success("Attribute updated");
            } else {
                await contentService.createAttribute(payload);
                toast.success("Attribute created");
            }
            fetchAttributes();
            setModalOpen(false);
        } catch (error) {
            console.error("Save error:", error);
            toast.error(error.response?.data?.message || "Failed to save attribute");
        }
    };

    const addValue = () => {
        if (!newValue.trim()) return;
        const currentValues = Array.isArray(editData.values) ? editData.values : [];
        if (currentValues.includes(newValue.trim())) {
            toast.error("Value already exists");
            return;
        }
        setEditData({ ...editData, values: [...currentValues, newValue.trim()] });
        setNewValue("");
    };

    const removeValue = (valToRemove) => {
        const currentValues = Array.isArray(editData.values) ? editData.values : [];
        setEditData({ ...editData, values: currentValues.filter(v => v !== valToRemove) });
    };

    // Delete
    const [deleteId, setDeleteId] = useState(null);

    return (
        <div className="bg-white rounded-xl p-6 shadow">
            <div className="flex justify-between mb-4">
                <h2 className="text-xl font-semibold">Product Attributes</h2>

                <button
                    onClick={() => {
                        setEditData({ name: "", type: "specification", values: [] });
                        setModalOpen(true);
                    }}
                    className="px-4 py-2 bg-[#0c2d50] text-white rounded flex gap-2 items-center"
                >
                    <FiPlus /> Add Attribute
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
                            <th className="p-3">Name</th>
                            <th className="p-3">Type</th>
                            <th className="p-3">Values</th>
                            <th className="p-3">Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {attributes.length > 0 ? (
                            attributes
                                .filter((a) => a.name.toLowerCase().includes(search.toLowerCase()))
                                .map((attr, i) => (
                                    <tr key={attr.id} className={i % 2 === 0 ? "bg-gray-50" : ""}>
                                        <td className="p-3">{i + 1}</td>
                                        <td className="p-3 font-medium">{attr.name}</td>
                                        <td className="p-3">
                                            <span className={`px-2 py-1 rounded text-xs ${attr.type === 'variant' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                                {attr.type}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex flex-wrap gap-1">
                                                {(attr.values || []).slice(0, 5).map((v, idx) => (
                                                    <span key={idx} className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-xs">{v}</span>
                                                ))}
                                                {(attr.values || []).length > 5 && <span className="text-xs text-gray-500">+{attr.values.length - 5} more</span>}
                                            </div>
                                        </td>

                                        <td className="p-3 flex gap-3">
                                            <button
                                                onClick={() => {
                                                    setEditData(attr);
                                                    setModalOpen(true);
                                                }}
                                                className="text-blue-600"
                                            >
                                                <FiEdit />
                                            </button>

                                            <button
                                                onClick={() => setDeleteId(attr.id)}
                                                className="text-red-600"
                                            >
                                                <FiTrash2 />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="p-4 text-center text-gray-500">No attributes found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            )}

            {/* ADD / EDIT MODAL */}
            {modalOpen && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-xl w-[500px] max-h-[90vh] overflow-y-auto">
                        <h3 className="text-lg font-semibold mb-4">
                            {editData.id ? "Edit Attribute" : "Add Attribute"}
                        </h3>

                        <div className="mb-4">
                            <label className="block text-sm font-medium mb-1">Attribute Name *</label>
                            <input
                                type="text"
                                placeholder="e.g. Color, Size"
                                className="border w-full px-3 py-2 rounded"
                                value={editData.name}
                                onChange={(e) =>
                                    setEditData({ ...editData, name: e.target.value })
                                }
                            />
                        </div>

                        <div className="mb-4">
                            <label className="block text-sm font-medium mb-1">Type</label>
                            <select
                                className="border w-full px-3 py-2 rounded"
                                value={editData.type}
                                onChange={(e) => setEditData({ ...editData, type: e.target.value })}
                            >
                                <option value="specification">Specification (Display Only)</option>
                                <option value="variant">Variant (For Products SKU)</option>
                            </select>
                            <p className="text-xs text-gray-500 mt-1">Select 'Variant' if this attribute is used to create product variations (e.g. Size, Color).</p>
                        </div>

                        <div className="mb-4">
                            <label className="block text-sm font-medium mb-1">Values</label>
                            <div className="flex gap-2 mb-2">
                                <input
                                    type="text"
                                    placeholder="Add value (e.g. Red)"
                                    className="border flex-1 px-3 py-1 rounded"
                                    value={newValue}
                                    onChange={(e) => setNewValue(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && addValue()}
                                />
                                <button onClick={addValue} className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300">+</button>
                            </div>

                            <div className="flex flex-wrap gap-2 border p-2 rounded min-h-[60px] max-h-[150px] overflow-y-auto bg-gray-50">
                                {(editData.values || []).map((val, idx) => (
                                    <div key={idx} className="bg-white border px-2 py-1 rounded flex items-center gap-2 text-sm">
                                        <span>{val}</span>
                                        <button onClick={() => removeValue(val)} className="text-red-500 hover:text-red-700"><FiX /></button>
                                    </div>
                                ))}
                                {(editData.values || []).length === 0 && <span className="text-gray-400 text-sm">No values added yet.</span>}
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => setModalOpen(false)}
                                className="px-4 py-1 border rounded"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={saveAttribute}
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
                        <h3 className="text-lg font-semibold mb-4">Delete Attribute?</h3>
                        <p className="text-sm text-gray-500 mb-4">Are you sure? This might affect products using this attribute.</p>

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
                                        await contentService.deleteAttribute(deleteId);
                                        toast.success("Attribute deleted");
                                        fetchAttributes();
                                    } catch (error) {
                                        toast.error("Failed to delete attribute");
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
