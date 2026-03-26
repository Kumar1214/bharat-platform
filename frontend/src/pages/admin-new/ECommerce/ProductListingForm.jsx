import React, { useState, useEffect } from 'react';
import { FiPackage, FiTag, FiBox, FiGrid, FiList, FiPlus, FiSearch, FiFilter, FiEdit2, FiTrash2, FiEye, FiX, FiCheck, FiChevronDown, FiChevronUp, FiCamera, FiUpload, FiImage, FiMapPin, FiDollarSign, FiPercent, FiShoppingBag, FiStar, FiTruck, FiSettings, FiAlertCircle } from 'react-icons/fi';
import FileUploader from '../../../components/FileUploader';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../../services/api';
import toast from 'react-hot-toast';

const ProductListingForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    shortDescription: '',
    sku: '',
    barcode: '',
    price: '',
    salePrice: '',
    costPrice: '',
    currency: 'INR',
    taxClass: 'standard',
    stockQuantity: '',
    minStockLevel: '',
    stockStatus: 'instock',
    backorders: 'no',
    soldIndividually: false,
    weight: '',
    dimensions: {
      length: '',
      width: '',
      height: ''
    },
    shippingClass: 'standard',
    categories: [],
    tags: [],
    brand: '',
    attributes: [],
    images: [],
    featuredImage: '',
    galleryImages: [],
    seoTitle: '',
    metaDescription: '',
    metaKeywords: '',
    status: 'draft',
    featured: false,
    trending: false,
    freeShipping: false,
    cashOnDelivery: true,
    warranty: '',
    // Indian market specific fields
    hsnCode: '',
    gstRate: '18',
    fassCode: '',
    countryOfOrigin: 'India',
    manufacturerName: '',
    importerName: '',
    packerName: '',
    expiryDate: '',
    mfgDate: '',
    batchNumber: '',
    ingredients: '',
    usageInstructions: '',
    sideEffects: '',
    benefits: '',
    // Payment options
    upiEnabled: true,
    codAvailable: true,
    emiOptions: false,
    exchangeAvailable: false,
    giftWrap: false,
    // Regional support
    hindiName: '',
    // Sustainability
    ecoFriendly: false,
    organicCertified: false
  });

  const [activeTab, setActiveTab] = useState('general');
  const [imagePreviews, setImagePreviews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [hsnCodes, setHsnCodes] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [hsnWarning, setHsnWarning] = useState('');

  // Fetch categories and HSN codes from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch categories
        const categoriesRes = await api.get('/marketplace/categories');
        if (categoriesRes.data && categoriesRes.data.data) {
          setCategories(categoriesRes.data.data);
        }

        // Fetch HSN codes
        const hsnRes = await api.get('/hsn-codes?limit=100');
        if (hsnRes.data && hsnRes.data.data) {
          setHsnCodes(hsnRes.data.data);
        }

        // Fetch product if ID exists
        if (id) {
          setLoading(true);
          const productRes = await api.get(`/v1/products/${id}`);
          if (productRes.data.success) {
            const product = productRes.data.data;
            setFormData({
              ...product,
              categories: product.categoryId ? [product.categoryId] : (product.categories || []),
              galleryImages: product.images || [],
              price: product.price || '',
              salePrice: product.salePrice || '',
              costPrice: product.costPrice || '',
              stockQuantity: product.stockQuantity || '',
            });
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Failed to load product data');
      } finally {
        setLoadingCategories(false);
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // Handle HSN code change - auto-populate GST rate
  const handleHsnCodeChange = async (hsnCode) => {
    setFormData(prev => ({ ...prev, hsnCode }));
    setHsnWarning('');

    if (hsnCode.length >= 4) {
      try {
        const res = await api.get(`/hsn-codes/code/${hsnCode}/rate`);
        if (res.data.success) {
          setFormData(prev => ({ ...prev, gstRate: res.data.data.gstRate.toString() }));
          if (res.data.data.isFmcg) {
            setHsnWarning('⚠️ This category requires FSSAI certification for food products');
          }
        }
      } catch (error) {
        console.log('HSN code not found in database');
      }
    }
  };

  // Brands will eventually come from API as well
  const brands = [
    { id: 1, name: 'Bharat Official' },
    { id: 2, name: 'Vedic Nature' },
    { id: 3, name: 'Organic India' },
    { id: 4, name: 'Ayush' }
  ];

  const taxClasses = [
    { id: 'standard', name: 'Standard' },
    { id: 'reduced', name: 'Reduced Rate' },
    { id: 'zero', name: 'Zero Rate' }
  ];

  const shippingClasses = [
    { id: 'standard', name: 'Standard' },
    { id: 'express', name: 'Express' },
    { id: 'free', name: 'Free Shipping' }
  ];

  const stockStatuses = [
    { id: 'instock', name: 'In Stock' },
    { id: 'outofstock', name: 'Out of Stock' },
    { id: 'onbackorder', name: 'On Backorder' }
  ];

  const backorderOptions = [
    { id: 'no', name: 'Do not allow' },
    { id: 'yes', name: 'Allow, but notify customer' },
    { id: 'notify', name: 'Allow' }
  ];

  const statuses = [
    { id: 'draft', name: 'Draft' },
    { id: 'pending', name: 'Pending Review' },
    { id: 'private', name: 'Private' },
    { id: 'publish', name: 'Published' }
  ];

  const gstRates = [
    { id: '0', name: '0%' },
    { id: '5', name: '5%' },
    { id: '12', name: '12%' },
    { id: '18', name: '18%' },
    { id: '28', name: '28%' }
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name.startsWith('dimensions.')) {
      const dimensionField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        dimensions: {
          ...prev.dimensions,
          [dimensionField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleCategoryChange = (categoryId) => {
    setFormData(prev => {
      const categories = [...prev.categories];
      const index = categories.indexOf(categoryId);

      if (index > -1) {
        categories.splice(index, 1);
      } else {
        categories.push(categoryId);
      }

      return { ...prev, categories };
    });
  };

  const handleTagChange = (e) => {
    const tags = e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag);
    setFormData(prev => ({ ...prev, tags }));
  };

  const handleAttributeChange = (index, field, value) => {
    const newAttributes = [...formData.attributes];
    newAttributes[index] = { ...newAttributes[index], [field]: value };
    setFormData(prev => ({ ...prev, attributes: newAttributes }));
  };

  const addAttribute = () => {
    setFormData(prev => ({
      ...prev,
      attributes: [...prev.attributes, { name: '', value: '' }]
    }));
  };

  const removeAttribute = (index) => {
    const newAttributes = [...formData.attributes];
    newAttributes.splice(index, 1);
    setFormData(prev => ({ ...prev, attributes: newAttributes }));
  };

  const handleImageUpload = (urls) => {
    setFormData(prev => ({
      ...prev,
      galleryImages: urls
    }));
  };

  const removeImage = (index) => {
    const newPreviews = [...imagePreviews];
    newPreviews.splice(index, 1);
    setImagePreviews(newPreviews);

    const newGallery = [...formData.galleryImages];
    newGallery.splice(index, 1);
    setFormData(prev => ({ ...prev, galleryImages: newGallery }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Map frontend status to backend expected status
      const selectedCategoryId = formData.categories.length > 0 ? formData.categories[0] : null;
      const categoryObj = categories.find(c => c.id === selectedCategoryId);

      const submittingData = {
        ...formData,
        status: formData.status === 'publish' ? 'published' : formData.status,
        category: categoryObj ? categoryObj.name : 'Other',
        categoryId: selectedCategoryId,
        // Convert prices to numbers
        price: parseFloat(formData.price) || 0,
        salePrice: formData.salePrice ? parseFloat(formData.salePrice) : null,
        stockQuantity: parseInt(formData.stockQuantity) || 0,
        hsnCode: formData.hsnCode || null
      };

      console.log('Submitting product:', submittingData);

      let response;
      if (id) {
        response = await api.put(`/v1/products/${id}`, submittingData);
      } else {
        response = await api.post('/v1/products', submittingData);
      }

      if (response.data.success) {
        toast.success(id ? 'Product updated successfully!' : 'Product created successfully!');
        // Small delay to let toast be seen
        setTimeout(() => {
          navigate('/admin/ecommerce/products');
        }, 1500);
      } else {
        toast.error(response.data.message || 'Failed to save product');
      }
    } catch (error) {
      console.error('Error creating product:', error);
      toast.error(error.response?.data?.message || 'Error occurred while saving product');
    } finally {
      setIsSubmitting(false);
    }
  };

  const generateSlug = () => {
    const slug = formData.name.toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    setFormData(prev => ({ ...prev, slug }));
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h1 className="text-2xl font-bold text-gray-900">{id ? 'Edit Product' : 'Add New Product'}</h1>
          <p className="text-gray-600">{id ? 'Update the product details below' : 'Fill in the product details below'}</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              {[
                { id: 'general', name: 'General', icon: FiPackage },
                { id: 'inventory', name: 'Inventory', icon: FiBox },
                { id: 'shipping', name: 'Shipping', icon: FiTruck },
                { id: 'images', name: 'Images', icon: FiImage },
                { id: 'pricing', name: 'Pricing', icon: FiDollarSign },
                { id: 'seo', name: 'SEO', icon: FiStar },
                { id: 'indian', name: 'Indian Market', icon: FiMapPin },
                { id: 'advanced', name: 'Advanced', icon: FiSettings }
              ].map((tab) => {
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${activeTab === tab.id
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                  >
                    <IconComponent className="mr-2 h-4 w-4" />
                    {tab.name}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-6">
            {/* General Tab */}
            {activeTab === 'general' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Enter product name"
                    />
                  </div>

                  <div>
                    <label htmlFor="slug" className="block text-sm font-medium text-gray-700 mb-1">
                      Slug *
                    </label>
                    <div className="flex">
                      <input
                        type="text"
                        id="slug"
                        name="slug"
                        value={formData.slug}
                        onChange={handleInputChange}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="product-slug"
                      />
                      <button
                        type="button"
                        onClick={generateSlug}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-r-lg border border-l-0 border-gray-300 hover:bg-gray-200"
                      >
                        Generate
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="shortDescription" className="block text-sm font-medium text-gray-700 mb-1">
                    Short Description
                  </label>
                  <textarea
                    id="shortDescription"
                    name="shortDescription"
                    value={formData.shortDescription}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Brief product description"
                  />
                </div>

                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Detailed product description"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="brand" className="block text-sm font-medium text-gray-700 mb-1">
                      Brand
                    </label>
                    <select
                      id="brand"
                      name="brand"
                      value={formData.brand}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="">Select a brand</option>
                      {brands.map(brand => (
                        <option key={brand.id} value={brand.name}>{brand.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Categories
                    </label>
                    <div className="space-y-2 max-h-40 overflow-y-auto p-2 border border-gray-300 rounded-lg">
                      {categories.map(category => (
                        <div key={category.id} className="flex items-center">
                          <input
                            type="checkbox"
                            id={`cat-${category.id}`}
                            checked={formData.categories.includes(category.id)}
                            onChange={() => handleCategoryChange(category.id)}
                            className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                          />
                          <label htmlFor={`cat-${category.id}`} className="ml-2 text-sm text-gray-700">
                            {category.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-1">
                    Tags
                  </label>
                  <input
                    type="text"
                    id="tags"
                    value={formData.tags.join(', ')}
                    onChange={handleTagChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Separate tags with commas"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="featured"
                      name="featured"
                      checked={formData.featured}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <label htmlFor="featured" className="ml-2 text-sm text-gray-700">
                      Featured Product
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="trending"
                      name="trending"
                      checked={formData.trending}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <label htmlFor="trending" className="ml-2 text-sm text-gray-700">
                      Trending Product
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="freeShipping"
                      name="freeShipping"
                      checked={formData.freeShipping}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <label htmlFor="freeShipping" className="ml-2 text-sm text-gray-700">
                      Free Shipping
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Inventory Tab */}
            {activeTab === 'inventory' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="sku" className="block text-sm font-medium text-gray-700 mb-1">
                      SKU (Stock Keeping Unit)
                    </label>
                    <input
                      type="text"
                      id="sku"
                      name="sku"
                      value={formData.sku}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Unique product identifier"
                    />
                  </div>

                  <div>
                    <label htmlFor="barcode" className="block text-sm font-medium text-gray-700 mb-1">
                      Barcode (ISBN, UPC, GTIN, etc.)
                    </label>
                    <input
                      type="text"
                      id="barcode"
                      name="barcode"
                      value={formData.barcode}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Product barcode"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="stockQuantity" className="block text-sm font-medium text-gray-700 mb-1">
                      Stock Quantity
                    </label>
                    <input
                      type="number"
                      id="stockQuantity"
                      name="stockQuantity"
                      value={formData.stockQuantity}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="0"
                    />
                  </div>

                  <div>
                    <label htmlFor="minStockLevel" className="block text-sm font-medium text-gray-700 mb-1">
                      Minimum Stock Level
                    </label>
                    <input
                      type="number"
                      id="minStockLevel"
                      name="minStockLevel"
                      value={formData.minStockLevel}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="stockStatus" className="block text-sm font-medium text-gray-700 mb-1">
                      Stock Status
                    </label>
                    <select
                      id="stockStatus"
                      name="stockStatus"
                      value={formData.stockStatus}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      {stockStatuses.map(status => (
                        <option key={status.id} value={status.id}>{status.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="backorders" className="block text-sm font-medium text-gray-700 mb-1">
                      Allow Backorders
                    </label>
                    <select
                      id="backorders"
                      name="backorders"
                      value={formData.backorders}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      {backorderOptions.map(option => (
                        <option key={option.id} value={option.id}>{option.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="soldIndividually"
                    name="soldIndividually"
                    checked={formData.soldIndividually}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                  />
                  <label htmlFor="soldIndividually" className="ml-2 text-sm text-gray-700">
                    Sold Individually (One item per order)
                  </label>
                </div>
              </div>
            )}

            {/* Shipping Tab */}
            {activeTab === 'shipping' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="weight" className="block text-sm font-medium text-gray-700 mb-1">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      id="weight"
                      name="weight"
                      value={formData.weight}
                      onChange={handleInputChange}
                      step="0.01"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Dimensions (cm)
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="number"
                        name="dimensions.length"
                        value={formData.dimensions.length}
                        onChange={handleInputChange}
                        step="0.01"
                        placeholder="Length"
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                      <input
                        type="number"
                        name="dimensions.width"
                        value={formData.dimensions.width}
                        onChange={handleInputChange}
                        step="0.01"
                        placeholder="Width"
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                      <input
                        type="number"
                        name="dimensions.height"
                        value={formData.dimensions.height}
                        onChange={handleInputChange}
                        step="0.01"
                        placeholder="Height"
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="shippingClass" className="block text-sm font-medium text-gray-700 mb-1">
                      Shipping Class
                    </label>
                    <select
                      id="shippingClass"
                      name="shippingClass"
                      value={formData.shippingClass}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      {shippingClasses.map(cls => (
                        <option key={cls.id} value={cls.id}>{cls.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="hsnCode" className="block text-sm font-medium text-gray-700 mb-1">
                      HSN/SAC Code (Searchable)
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        id="hsnCode"
                        name="hsnCode"
                        list="hsn-list"
                        value={formData.hsnCode}
                        onChange={(e) => handleHsnCodeChange(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="Search or enter HSN code"
                      />
                      <datalist id="hsn-list">
                        {hsnCodes.map(hsn => (
                          <option key={hsn.id} value={hsn.code}>{hsn.description}</option>
                        ))}
                      </datalist>
                      {hsnWarning && (
                        <p className="mt-1 text-xs text-amber-600 flex items-center">
                          <FiAlertCircle className="mr-1" /> {hsnWarning}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="gstRate" className="block text-sm font-medium text-gray-700 mb-1">
                      GST Rate (%)
                    </label>
                    <select
                      id="gstRate"
                      name="gstRate"
                      value={formData.gstRate}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      {gstRates.map(rate => (
                        <option key={rate.id} value={rate.id}>{rate.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cash on Delivery
                    </label>
                    <div className="flex space-x-4">
                      <div className="flex items-center">
                        <input
                          type="radio"
                          id="cod_yes"
                          name="cashOnDelivery"
                          checked={formData.cashOnDelivery}
                          onChange={() => setFormData(prev => ({ ...prev, cashOnDelivery: true }))}
                          className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                        />
                        <label htmlFor="cod_yes" className="ml-2 text-sm text-gray-700">
                          Yes
                        </label>
                      </div>
                      <div className="flex items-center">
                        <input
                          type="radio"
                          id="cod_no"
                          name="cashOnDelivery"
                          checked={!formData.cashOnDelivery}
                          onChange={() => setFormData(prev => ({ ...prev, cashOnDelivery: false }))}
                          className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                        />
                        <label htmlFor="cod_no" className="ml-2 text-sm text-gray-700">
                          No
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="warranty" className="block text-sm font-medium text-gray-700 mb-1">
                    Warranty Information
                  </label>
                  <textarea
                    id="warranty"
                    name="warranty"
                    value={formData.warranty}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Warranty terms and conditions"
                  />
                </div>

                <div>
                  <label htmlFor="returnPolicy" className="block text-sm font-medium text-gray-700 mb-1">
                    Return Policy
                  </label>
                  <textarea
                    id="returnPolicy"
                    name="returnPolicy"
                    value={formData.returnPolicy}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Return policy details"
                  />
                </div>
              </div>
            )}

            {/* Images Tab */}
            {activeTab === 'images' && (
              <div className="space-y-6">
                <div>
                  <FileUploader
                    value={formData.galleryImages}
                    onChange={handleImageUpload}
                    multiple={true}
                    accept="image/*"
                    label="Product Gallery Images"
                  />
                </div>
              </div>
            )}

            {/* Pricing Tab */}
            {activeTab === 'pricing' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
                      Regular Price *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-gray-500 sm:text-sm">₹</span>
                      </div>
                      <input
                        type="number"
                        id="price"
                        name="price"
                        value={formData.price}
                        onChange={handleInputChange}
                        step="0.01"
                        className="block w-full pl-7 pr-3 py-2 border border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="salePrice" className="block text-sm font-medium text-gray-700 mb-1">
                      Sale Price (Deal Price)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-gray-500 sm:text-sm">₹</span>
                      </div>
                      <input
                        type="number"
                        id="salePrice"
                        name="salePrice"
                        value={formData.salePrice}
                        onChange={handleInputChange}
                        step="0.01"
                        className="block w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="costPrice" className="block text-sm font-medium text-gray-700 mb-1">
                      Cost Price (Internal)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-gray-500 sm:text-sm">₹</span>
                      </div>
                      <input
                        type="number"
                        id="costPrice"
                        name="costPrice"
                        value={formData.costPrice}
                        onChange={handleInputChange}
                        step="0.01"
                        className="block w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="currency" className="block text-sm font-medium text-gray-700 mb-1">
                      Currency
                    </label>
                    <select
                      id="currency"
                      name="currency"
                      value={formData.currency}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="INR">INR (₹)</option>
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="taxClass" className="block text-sm font-medium text-gray-700 mb-1">
                      Tax Class
                    </label>
                    <select
                      id="taxClass"
                      name="taxClass"
                      value={formData.taxClass}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      {taxClasses.map(cls => (
                        <option key={cls.id} value={cls.id}>{cls.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Product Attributes
                  </label>
                  <div className="space-y-3">
                    {formData.attributes.map((attr, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="text"
                          value={attr.name}
                          onChange={(e) => handleAttributeChange(index, 'name', e.target.value)}
                          placeholder="Attribute name"
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        <input
                          type="text"
                          value={attr.value}
                          onChange={(e) => handleAttributeChange(index, 'value', e.target.value)}
                          placeholder="Attribute value"
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={() => removeAttribute(index)}
                          className="px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                        >
                          <FiX className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addAttribute}
                      className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                    >
                      <FiPlus className="mr-2 h-4 w-4" />
                      Add Attribute
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SEO Tab */}
            {activeTab === 'seo' && (
              <div className="space-y-6">
                <div>
                  <label htmlFor="seoTitle" className="block text-sm font-medium text-gray-700 mb-1">
                    SEO Title
                  </label>
                  <input
                    type="text"
                    id="seoTitle"
                    name="seoTitle"
                    value={formData.seoTitle}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="SEO-friendly title"
                  />
                  <p className="mt-1 text-xs text-gray-500">Recommended: Under 60 characters</p>
                </div>

                <div>
                  <label htmlFor="metaDescription" className="block text-sm font-medium text-gray-700 mb-1">
                    Meta Description
                  </label>
                  <textarea
                    id="metaDescription"
                    name="metaDescription"
                    value={formData.metaDescription}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Brief description for search engines"
                  />
                  <p className="mt-1 text-xs text-gray-500">Recommended: Under 160 characters</p>
                </div>

                <div>
                  <label htmlFor="metaKeywords" className="block text-sm font-medium text-gray-700 mb-1">
                    Meta Keywords
                  </label>
                  <input
                    type="text"
                    id="metaKeywords"
                    name="metaKeywords"
                    value={formData.metaKeywords}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Separate keywords with commas"
                  />
                </div>
              </div>
            )}

            {/* Indian Market Tab */}
            {activeTab === 'indian' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="countryOfOrigin" className="block text-sm font-medium text-gray-700 mb-1">
                      Country of Origin
                    </label>
                    <select
                      id="countryOfOrigin"
                      name="countryOfOrigin"
                      value={formData.countryOfOrigin}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="India">India</option>
                      <option value="Nepal">Nepal</option>
                      <option value="Sri Lanka">Sri Lanka</option>
                      <option value="Bangladesh">Bangladesh</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="hsnCode" className="block text-sm font-medium text-gray-700 mb-1">
                      HSN/SAC Code
                    </label>
                    <input
                      type="text"
                      id="hsnCode"
                      name="hsnCode"
                      value={formData.hsnCode}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Enter HSN code"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="fassCode" className="block text-sm font-medium text-gray-700 mb-1">
                      FSSAI License Number (Required for Food)
                    </label>
                    <input
                      type="text"
                      id="fassCode"
                      name="fassCode"
                      value={formData.fassCode}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      placeholder="14-digit FSSAI number"
                    />
                  </div>

                  <div>
                    <label htmlFor="gstRate" className="block text-sm font-medium text-gray-700 mb-1">
                      GST Rate (%)
                    </label>
                    <select
                      id="gstRate"
                      name="gstRate"
                      value={formData.gstRate}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="0">0%</option>
                      <option value="5">5%</option>
                      <option value="12">12%</option>
                      <option value="18">18%</option>
                      <option value="28">28%</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label htmlFor="mfgDate" className="block text-sm font-medium text-gray-700 mb-1">
                      Manufacturing Date
                    </label>
                    <input
                      type="date"
                      id="mfgDate"
                      name="mfgDate"
                      value={formData.mfgDate}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700 mb-1">
                      Expiry Date
                    </label>
                    <input
                      type="date"
                      id="expiryDate"
                      name="expiryDate"
                      value={formData.expiryDate}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label htmlFor="batchNumber" className="block text-sm font-medium text-gray-700 mb-1">
                      Batch Number
                    </label>
                    <input
                      type="text"
                      id="batchNumber"
                      name="batchNumber"
                      value={formData.batchNumber}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Batch/Lot Number"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="manufacturerName" className="block text-sm font-medium text-gray-700 mb-1">
                    Manufacturer Name
                  </label>
                  <input
                    type="text"
                    id="manufacturerName"
                    name="manufacturerName"
                    value={formData.manufacturerName}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Manufacturer company name"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="ecoFriendly"
                      name="ecoFriendly"
                      checked={formData.ecoFriendly}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <label htmlFor="ecoFriendly" className="ml-2 text-sm text-gray-700">
                      Eco-Friendly
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="organicCertified"
                      name="organicCertified"
                      checked={formData.organicCertified}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <label htmlFor="organicCertified" className="ml-2 text-sm text-gray-700">
                      Organic Certified
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="fairTrade"
                      name="fairTrade"
                      checked={formData.fairTrade}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <label htmlFor="fairTrade" className="ml-2 text-sm text-gray-700">
                      Fair Trade
                    </label>
                  </div>
                </div>

                <div>
                  <label htmlFor="ingredients" className="block text-sm font-medium text-gray-700 mb-1">
                    Ingredients (for food/ayurvedic products)
                  </label>
                  <textarea
                    id="ingredients"
                    name="ingredients"
                    value={formData.ingredients}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="List all ingredients"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="usageInstructions" className="block text-sm font-medium text-gray-700 mb-1">
                      Usage Instructions
                    </label>
                    <textarea
                      id="usageInstructions"
                      name="usageInstructions"
                      value={formData.usageInstructions}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="How to use this product"
                    />
                  </div>

                  <div>
                    <label htmlFor="sideEffects" className="block text-sm font-medium text-gray-700 mb-1">
                      Side Effects (if any)
                    </label>
                    <textarea
                      id="sideEffects"
                      name="sideEffects"
                      value={formData.sideEffects}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Known side effects or precautions"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="benefits" className="block text-sm font-medium text-gray-700 mb-1">
                    Benefits
                  </label>
                  <textarea
                    id="benefits"
                    name="benefits"
                    value={formData.benefits}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Health/usage benefits of this product"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="upiEnabled"
                      name="upiEnabled"
                      checked={formData.upiEnabled}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <label htmlFor="upiEnabled" className="ml-2 text-sm text-gray-700">
                      Enable UPI Payments
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="emiOptions"
                      name="emiOptions"
                      checked={formData.emiOptions}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <label htmlFor="emiOptions" className="ml-2 text-sm text-gray-700">
                      EMI Payment Options
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="exchangeAvailable"
                      name="exchangeAvailable"
                      checked={formData.exchangeAvailable}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <label htmlFor="exchangeAvailable" className="ml-2 text-sm text-gray-700">
                      Exchange Available
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="giftWrap"
                      name="giftWrap"
                      checked={formData.giftWrap}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <label htmlFor="giftWrap" className="ml-2 text-sm text-gray-700">
                      Gift Wrapping Available
                    </label>
                  </div>
                </div>

                <div>
                  <label htmlFor="hindiName" className="block text-sm font-medium text-gray-700 mb-1">
                    Product Name in Hindi
                  </label>
                  <input
                    type="text"
                    id="hindiName"
                    name="hindiName"
                    value={formData.hindiName}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="उत्पाद का नाम हिंदी में"
                  />
                </div>
              </div>
            )}

            {/* Advanced Tab */}
            {activeTab === 'advanced' && (
              <div className="space-y-6">
                <div>
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                    Product Status
                  </label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    {statuses.map(status => (
                      <option key={status.id} value={status.id}>{status.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Product Variations</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-600 mb-4">Set up product variations for different sizes, colors, etc.</p>
                    <button
                      type="button"
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                    >
                      Add Variation
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Linked Products</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Up-Sells
                      </label>
                      <input
                        type="text"
                        placeholder="Search products..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Cross-Sells
                      </label>
                      <input
                        type="text"
                        placeholder="Search products..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-between">
            <button
              type="button"
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              Save Draft
            </button>
            <div className="space-x-3">
              <button
                type="button"
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
              >
                Preview
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`px-6 py-2 bg-orange-600 text-white font-bold rounded-lg shadow-md hover:bg-orange-700 transition-all ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'active:scale-95'}`}
              >
                {isSubmitting ? (id ? 'Updating...' : 'Publishing...') : (id ? 'Update Product' : 'Publish Product')}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductListingForm;