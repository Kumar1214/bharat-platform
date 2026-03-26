import React, { useState, useEffect } from 'react';
import { FiBox, FiTag, FiPlus, FiSearch, FiFilter, FiEdit2, FiTrash2, FiX, FiCheck } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import api from '../../../services/api';
import toast from 'react-hot-toast';

const ProductVariants = () => {
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Mock data for product variants
  const mockVariants = [
    {
      id: 1,
      name: 'Black, Large',
      sku: 'WBH-001-BLK-L',
      price: 2999,
      salePrice: 2499,
      stockQuantity: 15,
      weight: 0.25,
      length: 20,
      width: 18,
      height: 8,
      attributes: [
        { name: 'Color', value: 'Black' },
        { name: 'Size', value: 'Large' }
      ],
      isActive: true,
      isDefault: false,
      productId: 1,
      productName: 'Wireless Bluetooth Headphones'
    },
    {
      id: 2,
      name: 'White, Medium',
      sku: 'WBH-001-WHT-M',
      price: 2999,
      salePrice: 2499,
      stockQuantity: 20,
      weight: 0.25,
      length: 20,
      width: 18,
      height: 8,
      attributes: [
        { name: 'Color', value: 'White' },
        { name: 'Size', value: 'Medium' }
      ],
      isActive: true,
      isDefault: false,
      productId: 1,
      productName: 'Wireless Bluetooth Headphones'
    },
    {
      id: 3,
      name: 'Red, Small',
      sku: 'OCT-002-RD-S',
      price: 899,
      salePrice: 799,
      stockQuantity: 45,
      weight: 0.15,
      length: 30,
      width: 25,
      height: 2,
      attributes: [
        { name: 'Color', value: 'Red' },
        { name: 'Size', value: 'Small' }
      ],
      isActive: true,
      isDefault: false,
      productId: 2,
      productName: 'Organic Cotton T-Shirt'
    },
    {
      id: 4,
      name: 'Blue, Medium',
      sku: 'OCT-002-BL-M',
      price: 899,
      salePrice: 799,
      stockQuantity: 30,
      weight: 0.15,
      length: 30,
      width: 25,
      height: 2,
      attributes: [
        { name: 'Color', value: 'Blue' },
        { name: 'Size', value: 'Medium' }
      ],
      isActive: true,
      isDefault: true,
      productId: 2,
      productName: 'Organic Cotton T-Shirt'
    },
    {
      id: 5,
      name: 'Silver, One Size',
      sku: 'SFW-003-SLV-OS',
      price: 8999,
      salePrice: null,
      stockQuantity: 8,
      weight: 0.08,
      length: 45,
      width: 38,
      height: 12,
      attributes: [
        { name: 'Color', value: 'Silver' },
        { name: 'Size', value: 'One Size' }
      ],
      isActive: true,
      isDefault: false,
      productId: 3,
      productName: 'Smart Fitness Watch'
    },
    {
      id: 6,
      name: 'Black, One Size',
      sku: 'SFW-003-BLK-OS',
      price: 8999,
      salePrice: null,
      stockQuantity: 12,
      weight: 0.08,
      length: 45,
      width: 38,
      height: 12,
      attributes: [
        { name: 'Color', value: 'Black' },
        { name: 'Size', value: 'One Size' }
      ],
      isActive: true,
      isDefault: false,
      productId: 3,
      productName: 'Smart Fitness Watch'
    }
  ];

  // Fetch product variants from API
  const fetchVariants = async () => {
    setLoading(true);
    try {
      // Get products with variants included
      const response = await api.get('/products', {
        params: { limit: 100, includeVariants: true }
      });

      let allVariants = [];

      if (response.data && response.data.data) {
        const products = response.data.data;
        // Extract variants from products
        products.forEach(product => {
          if (product.variants && Array.isArray(product.variants)) {
            product.variants.forEach(variant => {
              allVariants.push({
                ...variant,
                productId: product.id,
                productName: product.name
              });
            });
          }
        });
      } else if (response.data && Array.isArray(response.data)) {
        // Handle direct array response
        response.data.forEach(product => {
          if (product.variants && Array.isArray(product.variants)) {
            product.variants.forEach(variant => {
              allVariants.push({
                ...variant,
                productId: product.id,
                productName: product.name
              });
            });
          }
        });
      }

      setVariants(allVariants);
    } catch (error) {
      console.error('Error fetching variants:', error);
      toast.error('Failed to load product variants');
      setVariants([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVariants();
  }, []);

  // Filter variants based on search term and product
  const filteredVariants = variants.filter(variant => {
    const matchesSearch = variant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      variant.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProduct = selectedProduct ? variant.productName === selectedProduct : true;
    return matchesSearch && matchesProduct;
  });

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredVariants.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredVariants.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Variants</h1>
          <p className="text-gray-600">Manage product variations and options</p>
        </div>
        <Link
          to="/admin/ecommerce/variants/create"
          className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <FiPlus className="mr-2" />
          Add Variant
        </Link>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Search variants..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1); // Reset to first page when searching
                }}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
            <select
              value={selectedProduct}
              onChange={(e) => {
                setSelectedProduct(e.target.value);
                setCurrentPage(1); // Reset to first page when filtering
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Products</option>
              <option value="Wireless Bluetooth Headphones">Wireless Bluetooth Headphones</option>
              <option value="Organic Cotton T-Shirt">Organic Cotton T-Shirt</option>
              <option value="Smart Fitness Watch">Smart Fitness Watch</option>
            </select>
          </div>

          <div className="flex items-end">
            <button className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center">
              <FiFilter className="mr-2" />
              More Filters
            </button>
          </div>
        </div>
      </div>

      {/* Variants Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Variant</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SKU</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dimensions</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Weight</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {currentItems.map((variant) => (
                <tr key={variant.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-gray-200 rounded-lg flex items-center justify-center">
                        <FiBox className="text-gray-500" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{variant.name}</div>
                        <div className="text-sm text-gray-500">{variant.productName}</div>
                        <div className="text-xs text-gray-400 mt-1">
                          {variant.attributes.map(attr => `${attr.name}: ${attr.value}`).join(', ')}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{variant.sku}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      ₹{variant.salePrice ? variant.salePrice.toLocaleString() : variant.price.toLocaleString()}
                    </div>
                    {variant.salePrice && (
                      <div className="text-sm text-gray-500 line-through">₹{variant.price.toLocaleString()}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${variant.stockQuantity > 10
                        ? 'bg-green-100 text-green-800'
                        : variant.stockQuantity > 0
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                      {variant.stockQuantity} in stock
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {variant.length}×{variant.width}×{variant.height} cm
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {variant.weight} kg
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {variant.isActive ? (
                        <FiCheck className="text-green-500 mr-1" />
                      ) : (
                        <FiX className="text-red-500 mr-1" />
                      )}
                      <span>{variant.isActive ? 'Active' : 'Inactive'}</span>
                      {variant.isDefault && (
                        <span className="ml-2 px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">Default</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <Link to={`/admin/ecommerce/variants/${variant.id}/edit`} className="text-green-600 hover:text-green-900">
                        <FiEdit2 />
                      </Link>
                      <button className="text-red-600 hover:text-red-900">
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white px-6 py-3 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing <span className="font-medium">{indexOfFirstItem + 1}</span> to{' '}
              <span className="font-medium">{Math.min(indexOfLastItem, filteredVariants.length)}</span> of{' '}
              <span className="font-medium">{filteredVariants.length}</span> results
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-3 py-1 rounded-md text-sm ${currentPage === 1
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
              >
                Previous
              </button>

              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => handlePageChange(i + 1)}
                  className={`px-3 py-1 rounded-md text-sm ${currentPage === i + 1
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                >
                  {i + 1}
                </button>
              ))}

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`px-3 py-1 rounded-md text-sm ${currentPage === totalPages
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductVariants;