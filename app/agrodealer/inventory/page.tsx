// app/agrodealer/inventory/page.tsx
'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/components/contexts/AuthContext';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  original_price?: number;
  stock: number;
  unit: string;
  images: string[];
  shops: string[];
  status: 'active' | 'out_of_stock' | 'discontinued';
  created_at: string;
  contact_email?: string;
  contact_phone?: string;
  supplier_name?: string;
}

export default function ProductCatalog() {
  const { user } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  
  // Add product modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [addError, setAddError] = useState('');

  // Image upload state
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  // Image viewer state
  const [showImageViewer, setShowImageViewer] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [currentProductImages, setCurrentProductImages] = useState<string[]>([]);

  // Add product form state
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    original_price: '',
    stock: '',
    unit: '',
  });

  const categories = [
    { id: 'all', name: 'All Products', icon: '📦' },
    { id: 'seeds', name: 'Seeds', icon: '🌱' },
    { id: 'fertilizers', name: 'Fertilizers', icon: '🧪' },
    { id: 'chemicals', name: 'Chemicals', icon: '⚗️' },
    { id: 'equipment', name: 'Equipment', icon: '🔧' },
    { id: 'irrigation', name: 'Irrigation', icon: '💧' },
  ];

  const productCategories = [
    'seeds',
    'fertilizers',
    'chemicals',
    'equipment',
    'irrigation',
    'tools',
    'others'
  ];

  const units = [
    'kg',
    'g',
    'litre',
    'ml',
    'piece',
    'bundle',
    'bag',
    'acre',
    'unit'
  ];

  // Fetch products on mount
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/dealer/products');
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch products');
      }
      
      if (data.products) {
        setProducts(data.products);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setError(error instanceof Error ? error.message : 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const response = await fetch(`/api/dealer/products/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setProducts(products.filter(p => p.id !== id));
        setShowDeleteModal(false);
        setProductToDelete(null);
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to delete product');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Failed to delete product');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    if (images.length + files.length > 5) {
      alert('You can only upload up to 5 images');
      return;
    }

    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        alert(`${file.name} is not an image`);
        return false;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert(`${file.name} is too large (max 5MB)`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    setImages(prev => [...prev, ...validFiles]);

    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const uploadImagesToServer = async (files: File[]): Promise<string[]> => {
    const uploadedUrls: string[] = [];
    
    for (const file of files) {
      const formData = new FormData();
      formData.append('file', file);
      
      try {
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        
        if (response.ok) {
          const data = await response.json();
          uploadedUrls.push(data.url);
        } else {
          console.error('Failed to upload image:', await response.text());
        }
      } catch (error) {
        console.error('Error uploading image:', error);
      }
    }
    
    return uploadedUrls;
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setAddError('');

    try {
      if (!newProduct.name || !newProduct.price || !newProduct.category || !newProduct.stock || !newProduct.unit) {
        throw new Error('Please fill in all required fields');
      }

      let uploadedImageUrls: string[] = [];
      if (images.length > 0) {
        setUploadingImages(true);
        uploadedImageUrls = await uploadImagesToServer(images);
        setUploadingImages(false);
      }

      const productData = {
        name: newProduct.name,
        description: newProduct.description,
        category: newProduct.category,
        price: parseFloat(newProduct.price),
        original_price: newProduct.original_price ? parseFloat(newProduct.original_price) : null,
        stock: parseInt(newProduct.stock),
        unit: newProduct.unit,
        images: uploadedImageUrls,
        shops: ['Main Shop'],
        status: 'active',
      };

      const response = await fetch('/api/dealer/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add product');
      }

      setProducts([data.product, ...products]);
      
      setNewProduct({
        name: '',
        description: '',
        category: '',
        price: '',
        original_price: '',
        stock: '',
        unit: '',
      });
      setImages([]);
      setImagePreviews([]);
      setShowAddModal(false);
      
    } catch (error) {
      setAddError(error instanceof Error ? error.message : 'Failed to add product');
    } finally {
      setSaving(false);
      setUploadingImages(false);
    }
  };

  const openImageViewer = (images: string[], index: number) => {
    setCurrentProductImages(images);
    setCurrentImageIndex(index);
    setShowImageViewer(true);
  };

  const getCategoryCount = (categoryId: string) => {
    if (categoryId === 'all') return products.length;
    return products.filter(p => p.category?.toLowerCase() === categoryId).length;
  };

  const handleStatusChange = (status: string) => {
    setSelectedStatus(prev =>
      prev.includes(status)
        ? prev.filter(s => s !== status)
        : [...prev, status]
    );
  };

  const filteredProducts = products.filter(product => {
    if (selectedCategory !== 'all' && product.category?.toLowerCase() !== selectedCategory) return false;
    
    if (selectedStatus.length > 0) {
      if (selectedStatus.includes('low-stock') && product.stock > 10) return false;
      if (selectedStatus.includes('out-of-stock') && product.stock > 0) return false;
    }
    
    if (searchQuery && !product.name?.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    
    return true;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch(sortBy) {
      case 'price-low': return (a.price || 0) - (b.price || 0);
      case 'price-high': return (b.price || 0) - (a.price || 0);
      case 'name': return (a.name || '').localeCompare(b.name || '');
      case 'stock': return (b.stock || 0) - (a.stock || 0);
      default: return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
    }
  });

  const totalValue = products.reduce((sum, p) => sum + ((p.price || 0) * (p.stock || 0)), 0);
  const lowStockCount = products.filter(p => (p.stock || 0) < 20 && (p.stock || 0) > 0).length;
  const outOfStockCount = products.filter(p => (p.stock || 0) === 0).length;

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={['dealer']}>
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-green-500 border-t-transparent mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading your inventory...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute allowedRoles={['dealer']}>
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center">
          <div className="text-center bg-white p-8 rounded-2xl shadow-lg">
            <div className="text-6xl mb-4">⚠️</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Error Loading Products</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={fetchProducts}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['dealer']}>
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-green-100 shadow-sm sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-20">
              <div className="flex items-center space-x-4">
                <div className="h-12 w-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl shadow-lg flex items-center justify-center">
                  <span className="text-2xl">🌾</span>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-green-700 to-emerald-700 bg-clip-text text-transparent">
                    Agro-Supplier
                  </h1>
                  <span className="text-sm text-green-600 font-medium">My Products</span>
                </div>
              </div>
              <div className="flex items-center space-x-6">
                <div className="text-right">
                  <p className="text-sm text-gray-500">Welcome back,</p>
                  <p className="text-base font-semibold text-gray-800">{user?.full_name || 'Dealer'}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 shadow-lg flex items-center justify-center text-white font-bold text-lg">
                  {user?.full_name?.charAt(0) || user?.email?.charAt(0) || 'D'}
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Add Product Button */}
          <div className="mb-6 flex justify-end">
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
            >
              <span className="text-xl">➕</span>
              Add New Product
            </button>
          </div>

          <div className="flex gap-6">
            {/* Sidebar Filters */}
            <div className="w-80 flex-shrink-0">
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-green-100 overflow-y-auto custom-scrollbar sticky top-24" style={{ maxHeight: 'calc(100vh - 120px)' }}>
                <div className="p-5">
                  {/* Filter Header */}
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                      <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                      </svg>
                      Filters
                    </h2>
                    {(selectedCategory !== 'all' || selectedStatus.length > 0 || searchQuery) && (
                      <button 
                        onClick={() => {
                          setSelectedCategory('all');
                          setSelectedStatus([]);
                          setSearchQuery('');
                        }}
                        className="text-xs text-green-600 hover:text-green-700 font-medium bg-green-50 px-3 py-1.5 rounded-full transition-colors"
                      >
                        Reset all
                      </button>
                    )}
                  </div>

                  {/* Search */}
                  <div className="mb-6">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                      <svg className="w-5 h-5 text-gray-400 absolute left-3 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                  </div>
                  
                  {/* Categories Section */}
                  <div className="mb-6">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <span className="w-1 h-4 bg-green-500 rounded-full"></span>
                      CATEGORIES
                    </h3>
                    
                    <div className="space-y-1">
                      {categories.map((category) => (
                        <button
                          key={category.id}
                          onClick={() => setSelectedCategory(category.id)}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                            selectedCategory === category.id
                              ? 'bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border border-green-200 shadow-sm'
                              : 'text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span className="text-base">{category.icon}</span>
                            <span className="text-sm font-medium">{category.name}</span>
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            selectedCategory === category.id
                              ? 'bg-green-200 text-green-800'
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {getCategoryCount(category.id)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Inventory Status Section */}
                  <div className="mb-6">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <span className="w-1 h-4 bg-yellow-500 rounded-full"></span>
                      INVENTORY STATUS
                    </h3>
                    <div className="space-y-2">
                      <label className="flex items-center justify-between p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                          <span className="text-sm text-gray-700">Low Stock (&lt;20 units)</span>
                        </div>
                        <input 
                          type="checkbox" 
                          className="w-4 h-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                          checked={selectedStatus.includes('low-stock')}
                          onChange={() => handleStatusChange('low-stock')}
                        />
                      </label>
                      <label className="flex items-center justify-between p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          <span className="text-sm text-gray-700">Out of Stock</span>
                        </div>
                        <input 
                          type="checkbox" 
                          className="w-4 h-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                          checked={selectedStatus.includes('out-of-stock')}
                          onChange={() => handleStatusChange('out-of-stock')}
                        />
                      </label>
                    </div>
                  </div>

                  {/* Quick Stats */}
                  <div className="pt-4 border-t border-gray-200">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">YOUR STATS</h4>
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4">
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Total Value</span>
                          <span className="font-semibold text-gray-800">KSh {totalValue.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Total Products</span>
                          <span className="font-semibold text-gray-800">{products.length}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Low Stock Items</span>
                          <span className="font-semibold text-yellow-600 bg-yellow-100 px-2 py-0.5 rounded-full text-xs">{lowStockCount}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Out of Stock</span>
                          <span className="font-semibold text-red-600 bg-red-100 px-2 py-0.5 rounded-full text-xs">{outOfStockCount}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 min-w-0">
              {/* Header */}
              <div className="relative mb-6">
                <div className="absolute -top-4 -left-4 w-24 h-24 bg-green-200 rounded-full opacity-20 blur-2xl"></div>
                <div className="relative">
                  <h2 className="text-3xl font-bold text-gray-800">My Products</h2>
                  <p className="text-gray-600 mt-2">
                    Manage and track your agricultural products across all shop locations.
                  </p>
                </div>
              </div>

              {/* Toolbar */}
              <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500">Showing</span>
                      <span className="text-lg font-bold text-green-600">{sortedProducts.length}</span>
                      <span className="text-sm text-gray-500">products</span>
                    </div>
                    <div className="h-4 w-px bg-gray-300"></div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setViewMode('grid')}
                        className={`p-2 rounded-lg transition-colors ${
                          viewMode === 'grid' ? 'bg-green-100 text-green-600' : 'text-gray-400 hover:text-gray-600'
                        }`}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                      </button>
                      <button 
                        onClick={() => setViewMode('list')}
                        className={`p-2 rounded-lg transition-colors ${
                          viewMode === 'list' ? 'bg-green-100 text-green-600' : 'text-gray-400 hover:text-gray-600'
                        }`}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-500">Sort by:</span>
                    <select 
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="text-sm border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
                    >
                      <option value="newest">📅 Newest First</option>
                      <option value="price-low">💰 Price: Low to High</option>
                      <option value="price-high">💰 Price: High to Low</option>
                      <option value="name">📝 Name</option>
                      <option value="stock">📦 Stock: High to Low</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Products Grid/List */}
              {sortedProducts.length === 0 ? (
                <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-green-100 p-12 text-center">
                  <div className="text-8xl mb-4">📦</div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">No Products Found</h3>
                  <p className="text-gray-600 mb-6">Get started by adding your first product to the inventory.</p>
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all"
                  >
                    <span>➕</span>
                    Add Your First Product
                  </button>
                </div>
              ) : (
                <div className={`grid ${
                  viewMode === 'grid' 
                    ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6' 
                    : 'grid-cols-1 gap-4'
                }`}>
                  {sortedProducts.map((product) => (
                    <div 
                      key={product.id} 
                      className={`group relative bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden ${
                        viewMode === 'list' ? 'flex' : ''
                      }`}
                    >
                      {/* Status Badges */}
                      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
                        {product.stock === 0 && (
                          <span className="flex items-center gap-1 bg-red-100 text-red-700 text-xs font-medium px-2 py-1 rounded-full">
                            <span className="w-1 h-1 bg-red-500 rounded-full"></span>
                            Out of Stock
                          </span>
                        )}
                        {product.stock > 0 && product.stock < 20 && (
                          <span className="flex items-center gap-1 bg-yellow-100 text-yellow-700 text-xs font-medium px-2 py-1 rounded-full">
                            <span className="w-1 h-1 bg-yellow-500 rounded-full animate-pulse"></span>
                            Low Stock ({product.stock})
                          </span>
                        )}
                      </div>
                      
                      {viewMode === 'grid' ? (
                        <>
                          <div className="p-6">
                            {/* Category Badge and Image */}
                            <div className="flex items-center justify-between mb-4">
                              <span className="inline-flex items-center gap-2 text-xs font-semibold text-green-600 bg-green-50 px-3 py-1.5 rounded-full">
                                <span>{categories.find(c => c.id === product.category?.toLowerCase())?.icon || '📦'}</span>
                                {product.category?.toUpperCase()}
                              </span>
                              
                              {/* Product Image */}
                              {product.images && product.images.length > 0 ? (
                                <button
                                  onClick={() => openImageViewer(product.images, 0)}
                                  className="relative w-12 h-12 rounded-lg overflow-hidden border-2 border-green-100 hover:border-green-300 transition-colors group/image"
                                >
                                  <img 
                                    src={product.images[0]} 
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                  />
                                  {product.images.length > 1 && (
                                    <span className="absolute -bottom-1 -right-1 bg-green-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                      +{product.images.length - 1}
                                    </span>
                                  )}
                                </button>
                              ) : (
                                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                  <span className="text-2xl opacity-50">📦</span>
                                </div>
                              )}
                            </div>
                            
                            {/* Product Name */}
                            <h3 className="text-lg font-semibold text-gray-800 mb-2 group-hover:text-green-600 transition-colors line-clamp-2">
                              {product.name}
                            </h3>
                            
                            {/* Supplier Name */}
                            {product.supplier_name && (
                              <p className="text-sm text-gray-600 mb-2">
                                <span className="font-medium">Supplier:</span> {product.supplier_name}
                              </p>
                            )}
                            
                            {/* Description */}
                            {product.description && (
                              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                {product.description}
                              </p>
                            )}
                            
                            {/* Stock Bar */}
                            {product.stock > 0 && (
                              <div className="flex items-center gap-2 mb-3">
                                <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                  <div 
                                    className={`h-full rounded-full ${
                                      product.stock < 20 ? 'bg-yellow-500' : 'bg-green-500'
                                    }`}
                                    style={{ width: `${Math.min((product.stock / 200) * 100, 100)}%` }}
                                  ></div>
                                </div>
                                <span className="text-xs text-gray-500">{product.stock} {product.unit}</span>
                              </div>
                            )}
                            
                            {/* Price */}
                            <div className="flex items-baseline gap-2 mb-3">
                              <span className="text-2xl font-bold text-gray-800">KSh {product.price?.toLocaleString()}</span>
                              {product.original_price && product.original_price > product.price && (
                                <>
                                  <span className="text-sm text-gray-400 line-through">KSh {product.original_price?.toLocaleString()}</span>
                                  <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                                    Save {Math.round(((product.original_price - product.price) / product.original_price) * 100)}%
                                  </span>
                                </>
                              )}
                            </div>
                            
                            {/* Shop Locations */}
                            {product.shops && product.shops.length > 0 && (
                              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                                <span className="text-gray-400">📍</span>
                                <span className="truncate">{product.shops.join(', ')}</span>
                              </div>
                            )}

                            {/* Contact Information */}
                            {(product.contact_email || product.contact_phone) && (
                              <div className="mt-3 pt-3 border-t border-gray-100">
                                <div className="flex items-center justify-between mb-2">
                                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    Contact Information
                                  </h4>
                                  {product.supplier_name && (
                                    <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                                      {product.supplier_name}
                                    </span>
                                  )}
                                </div>
                                <div className="space-y-2">
                                  {product.contact_email && (
                                    <div className="flex items-center gap-2 text-sm">
                                      <span className="text-gray-400">📧</span>
                                      <a 
                                        href={`mailto:${product.contact_email}`}
                                        className="text-green-600 hover:text-green-700 hover:underline truncate"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        {product.contact_email}
                                      </a>
                                    </div>
                                  )}
                                  {product.contact_phone && (
                                    <div className="flex items-center gap-2 text-sm">
                                      <span className="text-gray-400">📞</span>
                                      <a 
                                        href={`tel:${product.contact_phone}`}
                                        className="text-green-600 hover:text-green-700 hover:underline"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        {product.contact_phone}
                                      </a>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                          
                          {/* Actions - REMOVED EDIT, VIEW, DELETE BUTTONS */}
                        </>
                      ) : (
                        // List View with images - REMOVED ACTION BUTTONS
                        <div className="flex items-center p-4 w-full">
                          <button
                            onClick={() => product.images?.length > 0 && openImageViewer(product.images, 0)}
                            className="w-12 h-12 bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl flex items-center justify-center text-2xl mr-4 overflow-hidden flex-shrink-0 hover:ring-2 hover:ring-green-300 transition-all"
                          >
                            {product.images && product.images.length > 0 ? (
                              <img 
                                src={product.images[0]} 
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              '📦'
                            )}
                          </button>
                          <div className="flex-1 grid grid-cols-8 gap-4 items-center">
                            <div className="col-span-2">
                              <h3 className="font-semibold text-gray-800">{product.name}</h3>
                              {product.supplier_name && (
                                <span className="text-xs text-gray-500">{product.supplier_name}</span>
                              )}
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">{product.category}</span>
                            </div>
                            <div>
                              <span className="text-sm font-medium text-gray-800">KSh {product.price?.toLocaleString()}</span>
                            </div>
                            <div>
                              <span className={`text-sm font-medium ${
                                product.stock === 0 ? 'text-red-600' : 
                                product.stock < 20 ? 'text-yellow-600' : 'text-green-600'
                              }`}>
                                {product.stock} {product.unit}
                              </span>
                            </div>
                            {/* Contact Info in List View */}
                            <div className="col-span-2">
                              {product.contact_email && (
                                <div className="text-xs text-gray-600 truncate">
                                  📧 {product.contact_email}
                                </div>
                              )}
                              {product.contact_phone && (
                                <div className="text-xs text-gray-600">
                                  📞 {product.contact_phone}
                                </div>
                              )}
                            </div>
                            {/* Actions column - REMOVED */}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {sortedProducts.length > 0 && (
                <div className="mt-8 flex items-center justify-between">
                  <p className="text-sm text-gray-500">
                    Showing <span className="font-medium">1-{sortedProducts.length}</span> of{' '}
                    <span className="font-medium">{products.length}</span> products
                  </p>
                  <div className="flex gap-2">
                    <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 hover:border-gray-400 transition-colors flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                      Previous
                    </button>
                    <button className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg text-sm font-medium shadow-md hover:shadow-lg transition-all">1</button>
                    <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">2</button>
                    <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">3</button>
                    <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 hover:border-gray-400 transition-colors flex items-center gap-1">
                      Next
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Add Product Modal with Image Upload */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-gray-900">Add New Product</h3>
                  <button
                    onClick={() => {
                      setShowAddModal(false);
                      setImages([]);
                      setImagePreviews([]);
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>

                {addError && (
                  <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
                    {addError}
                  </div>
                )}

                <form onSubmit={handleAddProduct} className="space-y-4">
                  {/* Image Upload Section */}
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Product Images (Up to 5 images, max 5MB each)
                    </label>
                    
                    {/* Image Previews */}
                    {imagePreviews.length > 0 && (
                      <div className="grid grid-cols-5 gap-2 mb-3">
                        {imagePreviews.map((preview, index) => (
                          <div key={index} className="relative group">
                            <img
                              src={preview}
                              alt={`Preview ${index + 1}`}
                              className="w-full h-20 object-cover rounded-lg border border-gray-200"
                            />
                            <button
                              type="button"
                              onClick={() => removeImage(index)}
                              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Upload Button */}
                    <div className="flex items-center justify-center">
                      <label className="cursor-pointer">
                        <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                          <span className="text-xl">📷</span>
                          <span className="text-sm font-medium">
                            {images.length > 0 ? 'Add More Images' : 'Select Images'}
                          </span>
                        </div>
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                          disabled={images.length >= 5}
                        />
                      </label>
                      {images.length > 0 && (
                        <span className="ml-2 text-sm text-gray-500">
                          {images.length}/5 images
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-2 text-center">
                      Click on product images after adding to view full size
                    </p>
                  </div>

                  {/* Product Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Product Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="e.g., Hybrid Maize Seeds"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={newProduct.description}
                      onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Product description..."
                    />
                  </div>

                  {/* Category and Unit */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Category <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="category"
                        value={newProduct.category}
                        onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      >
                        <option value="">Select category</option>
                        {productCategories.map(cat => (
                          <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Unit <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="unit"
                        value={newProduct.unit}
                        onChange={(e) => setNewProduct({...newProduct, unit: e.target.value})}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      >
                        <option value="">Select unit</option>
                        {units.map(unit => (
                          <option key={unit} value={unit}>{unit}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Price and Original Price */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Price (KSh) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        name="price"
                        value={newProduct.price}
                        onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                        required
                        min="0"
                        step="0.01"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        placeholder="0.00"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Original Price (Optional)
                      </label>
                      <input
                        type="number"
                        name="original_price"
                        value={newProduct.original_price}
                        onChange={(e) => setNewProduct({...newProduct, original_price: e.target.value})}
                        min="0"
                        step="0.01"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  {/* Stock */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Stock Quantity <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="stock"
                      value={newProduct.stock}
                      onChange={(e) => setNewProduct({...newProduct, stock: e.target.value})}
                      required
                      min="0"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="0"
                    />
                  </div>

                  {/* Form Actions */}
                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      disabled={saving || uploadingImages}
                      className="flex-1 px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {uploadingImages ? (
                        <>
                          <span className="animate-spin">⏳</span>
                          Uploading Images...
                        </>
                      ) : saving ? (
                        <>
                          <span className="animate-spin">⏳</span>
                          Adding Product...
                        </>
                      ) : (
                        'Add Product'
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddModal(false);
                        setImages([]);
                        setImagePreviews([]);
                      }}
                      className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Image Viewer Modal */}
        {showImageViewer && currentProductImages.length > 0 && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-[60]">
            <div className="relative w-full h-full flex items-center justify-center">
              <button
                onClick={() => setShowImageViewer(false)}
                className="absolute top-4 right-4 text-white text-2xl hover:text-gray-300 z-10 bg-black/50 rounded-full w-10 h-10 flex items-center justify-center"
              >
                ✕
              </button>
              
              {/* Previous button */}
              {currentProductImages.length > 1 && (
                <button
                  onClick={() => setCurrentImageIndex((prev) => (prev - 1 + currentProductImages.length) % currentProductImages.length)}
                  className="absolute left-4 text-white text-4xl hover:text-gray-300 z-10 bg-black/50 rounded-full w-12 h-12 flex items-center justify-center"
                >
                  ←
                </button>
              )}
              
              {/* Current image */}
              <div className="relative w-full h-full flex items-center justify-center p-8">
                <img
                  src={currentProductImages[currentImageIndex]}
                  alt="Product"
                  className="max-w-full max-h-full object-contain"
                />
              </div>
              
              {/* Next button */}
              {currentProductImages.length > 1 && (
                <button
                  onClick={() => setCurrentImageIndex((prev) => (prev + 1) % currentProductImages.length)}
                  className="absolute right-4 text-white text-4xl hover:text-gray-300 z-10 bg-black/50 rounded-full w-12 h-12 flex items-center justify-center"
                >
                  →
                </button>
              )}
              
              {/* Image counter */}
              {currentProductImages.length > 1 && (
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                  {currentImageIndex + 1} / {currentProductImages.length}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal - Keep but note it's no longer used since delete button removed */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full mx-4 p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Delete Product</h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete this product? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setProductToDelete(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => productToDelete && handleDeleteProduct(productToDelete)}
                  className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Navigation */}
        <div className="border-t border-gray-200 bg-white/80 backdrop-blur-sm mt-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-8">
                <Link href="/agrodealer/dashboard" className="text-sm text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-1">
                  <span>📊</span> Dashboard
                </Link>
                <Link href="/agrodealer/inventory" className="text-sm text-green-600 font-medium flex items-center gap-1">
                  <span>📦</span> My Products
                </Link>
                <Link href="/agrodealer/suppliers" className="text-sm text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-1">
                  <span>🤝</span> Suppliers
                </Link>
                <Link href="/agrodealer/shops" className="text-sm text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-1">
                  <span>🏪</span> My Shops
                </Link>
              </div>
              <div className="text-sm text-gray-500 flex items-center gap-4">
                <span>© 2024 Agro-Supplier</span>
                <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                <span>v2.0.0</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </ProtectedRoute>
  );
}