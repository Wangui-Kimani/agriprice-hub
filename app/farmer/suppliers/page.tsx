// app/farmer/suppliers/page.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/components/contexts/AuthContext';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import ChatModal from '@/components/ChatModal';
import 'leaflet/dist/leaflet.css';

const ShopLocationsMap = dynamic(() => import('@/app/components/map/ShopLocationsMap'), {
  ssr: false,
  loading: () => <div className="h-[500px] w-full bg-gray-100 animate-pulse rounded-[2rem] flex items-center justify-center text-gray-400">Loading Map...</div>
});
interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  unit: string;
  stock: number;
  images: string[];
  shops: string[];
  dealer_user_id: string;
  supplier_name: string;
  contact_phone: string;
  contact_email: string;
  contact_location: string;
  latitude?: number;
  longitude?: number;
  created_at: string;
}

export default function SuppliersPage() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState('all');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [mapCenter, setMapCenter] = useState<{lat: number, lng: number} | undefined>(undefined);
  const [mapZoom, setMapZoom] = useState(11);
  const [showMap, setShowMap] = useState(false);

  // Chat state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeReceiver, setActiveReceiver] = useState({ id: '', name: '', productId: '', productName: '' });

  const handleOpenChat = (dealerId: string, dealerName: string, productId?: string, productName?: string) => {
    setActiveReceiver({ 
      id: dealerId, 
      name: dealerName, 
      productId: productId || '', 
      productName: productName || '' 
    });
    setIsChatOpen(true);
  };

  // Derive unique shops from products that have coordinates
  const shops = products.reduce((acc, p) => {
    // Robust check for coordinates (0 is valid, so check against null/undefined/NaN)
    const lat = p.latitude !== undefined && p.latitude !== null ? Number(p.latitude) : NaN;
    const lng = p.longitude !== undefined && p.longitude !== null ? Number(p.longitude) : NaN;

    if (!isNaN(lat) && !isNaN(lng)) {
      // Group by supplier name AND address to show multiple locations
      const existingShop = acc.find(s => s.name === p.supplier_name && s.address === p.contact_location);
      if (existingShop) {
        if (!existingShop.products?.includes(p.name)) {
          existingShop.products?.push(p.name);
        }
      } else {
        acc.push({
          id: acc.length + 1,
          name: p.supplier_name,
          latitude: lat,
          longitude: lng,
          address: p.contact_location,
          phone: p.contact_phone,
          products: [p.name]
        });
      }
    }
    return acc;
  }, [] as any[]);

  const handleViewOnMap = (lat: number, lng: number) => {
    setMapCenter({ lat, lng });
    setMapZoom(15);
    setShowMap(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Update time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('/api/farmer/products');
        if (!response.ok) throw new Error('Failed to fetch products');
        const data = await response.json();
        setProducts(data.products || []);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const locations = ['all', ...new Set(products.map(p => p.contact_location).filter(l => l && l !== 'Unknown'))];
  const productCategories = ['all', ...new Set(products.map(p => p.category))];

  const filteredProducts = products.filter(product => {
    if (selectedLocation !== 'all' && product.contact_location !== selectedLocation) return false;
    if (selectedProduct !== 'all' && product.category !== selectedProduct) return false;
    if (searchTerm && 
      !product.name.toLowerCase().includes(searchTerm.toLowerCase()) && 
      !product.supplier_name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const handleLogout = async () => {
    try {
      await signOut();
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const formatTime = () => {
    return currentTime.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = () => {
    return currentTime.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleCallSupplier = (phone: string) => {
    if (phone) {
      window.location.href = `tel:${phone}`;
    } else {
      alert('Phone number not available');
    }
  };

  return (
    <ProtectedRoute allowedRoles={['farmer']}>
      <div className="min-h-screen bg-linear-to-br from-green-50 via-emerald-50 to-teal-50">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-green-100 shadow-sm sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-20">
              <div className="flex items-center space-x-4">
                <div className="h-12 w-12 bg-linear-to-br from-green-500 to-emerald-600 rounded-2xl shadow-lg flex items-center justify-center">
                  <span className="text-2xl">🤝</span>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-linear-to-r from-green-700 to-emerald-700 bg-clip-text text-transparent">
                    Suppliers Network
                  </h1>
                  <span className="text-sm text-green-600 font-medium">Verified agricultural input providers</span>
                </div>
              </div>
              <div className="flex items-center space-x-6">
                <div className="text-right">
                  <p className="text-sm text-gray-500">Welcome back,</p>
                  <p className="text-base font-semibold text-gray-800">{user?.full_name || 'Farmer'}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-linear-to-br from-green-400 to-emerald-500 shadow-lg flex items-center justify-center text-white font-bold text-lg">
                  {user?.full_name?.charAt(0) || user?.email?.charAt(0) || 'F'}
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Top Navigation Bar */}
          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-md border border-green-100 p-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <Link href="/farmer/dashboard" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                  Dashboard
                </Link>
                <Link href="/farmer/market-trends" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                  Market Trends
                </Link>
                <Link href="/farmer/suppliers" className="text-sm text-green-600 font-medium border-b-2 border-green-600 pb-1">
                  Suppliers
                </Link>
                <Link href="/farmer/alerts" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                  Alerts
                </Link>
              </div>
              <button 
                onClick={handleLogout}
                className="text-sm text-red-600 hover:text-red-700 transition-colors flex items-center gap-1"
              >
                <span>🚪</span>
                Logout
              </button>
            </div>
          </div>

          {/* Page Header */}
          <div className="relative mb-8">
            <div className="absolute -top-4 -left-4 w-24 h-24 bg-green-200 rounded-full opacity-20 blur-2xl"></div>
            <div className="relative flex items-center justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-3xl font-bold text-gray-800">Available Products</h2>
                  <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                    Live Data
                  </span>
                </div>
                <p className="text-gray-600">
                  Updated: {formatDate()}, {formatTime()} • Direct access to quality farm inputs
                </p>
              </div>
              <div className="flex bg-white p-1 rounded-xl shadow-md border border-green-100">
                <button 
                  onClick={() => setShowMap(false)}
                  className={`px-6 py-2 rounded-lg font-bold transition-all ${!showMap ? 'bg-green-600 text-white shadow-sm' : 'text-gray-500 hover:bg-green-50'}`}
                >
                  List View
                </button>
                <button 
                  onClick={() => setShowMap(true)}
                  className={`px-6 py-2 rounded-lg font-bold transition-all ${showMap ? 'bg-green-600 text-white shadow-sm' : 'text-gray-500 hover:bg-green-50'}`}
                >
                  Map View
                </button>
              </div>
            </div>
          </div>

          {showMap ? (
            /* Map View */
            <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
              <div className="bg-white/90 backdrop-blur-sm rounded-[2rem] shadow-2xl border border-green-100 overflow-hidden p-8">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                      <span className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-xl">📍</span>
                      Interactive Supplier Map
                    </h3>
                    <p className="text-gray-500 mt-1 ml-13">Navigate and find agrodealers near your location</p>
                  </div>
                  <div className="text-right bg-green-50 px-6 py-3 rounded-2xl border border-green-100">
                    <p className="text-[10px] font-bold text-green-600 uppercase tracking-[0.2em] mb-1">Active Shops</p>
                    <p className="text-3xl font-black text-gray-800">{shops.length}</p>
                  </div>
                </div>
                
                {!loading && shops.length > 0 ? (
                  <ShopLocationsMap 
                    shops={shops} 
                    centerLat={mapCenter?.lat || -1.286389} 
                    centerLng={mapCenter?.lng || 36.817223}
                    zoom={mapZoom}
                  />
                ) : (
                  <div className="h-[500px] bg-gray-50 rounded-[2rem] flex flex-col items-center justify-center border-2 border-dashed border-gray-200">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-4xl mb-4 animate-pulse">🗺️</div>
                    <p className="text-gray-400 font-medium italic">
                      {loading ? 'Fetching coordinate data...' : 'No shop locations available on the map yet.'}
                    </p>
                  </div>
                )}
              </div>

              {/* Quick Contact Legend - Matching Dealer Profile Styling */}
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2 px-2">
                  <span>📱</span>
                  Featured Shop Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {shops.slice(0, 3).map(shop => (
                    <div key={shop.id} className="bg-white/90 backdrop-blur-sm p-6 rounded-3xl shadow-xl border border-green-50 hover:border-green-500 transition-all group">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">🏪</div>
                        <button 
                          onClick={() => handleCallSupplier(shop.phone)}
                          className="p-3 bg-green-600 text-white rounded-2xl hover:bg-green-700 transition-all shadow-lg active:scale-95"
                          title="Call Dealer"
                        >
                          📞
                        </button>
                      </div>
                      
                      <h4 className="font-bold text-lg text-gray-800 mb-1">{shop.name}</h4>
                      <p className="text-sm text-gray-500 mb-4 line-clamp-1">{shop.address}</p>
                      
                      <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                        <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 mb-1">
                          <span>LAT</span>
                          <span className="text-gray-600">{Number(shop.latitude).toFixed(4)}</span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] font-mono text-gray-400">
                          <span>LNG</span>
                          <span className="text-gray-600">{Number(shop.longitude).toFixed(4)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* List View */
            <>
              {/* Trusted Suppliers Banner */}
              <div className="bg-linear-to-r from-green-600 to-emerald-600 rounded-2xl shadow-xl p-6 mb-8 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold mb-2 flex items-center gap-2">
                      <span>✅</span>
                      Agro-Dealer Products
                    </h3>
                    <p className="text-green-100">Connect with verified agricultural input providers directly</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-3xl font-bold">{loading ? '...' : products.length}</div>
                      <div className="text-green-100">Products Available</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-md border border-green-100 p-6">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center text-2xl">
                      ✅
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Verified Products</p>
                      <p className="text-2xl font-bold text-gray-800">{products.length}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-md border border-green-100 p-6">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-green-100 rounded-xl flex items-center justify-center text-2xl">
                      📦
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Active Dealers</p>
                      <p className="text-2xl font-bold text-gray-800">{new Set(products.map(p => p.supplier_name)).size}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-md border border-green-100 p-6">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-yellow-100 rounded-xl flex items-center justify-center text-2xl">
                      🚜
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Categories</p>
                      <p className="text-2xl font-bold text-gray-800">{productCategories.length - 1}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Filters */}
              <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-md border border-green-100 p-4 mb-6">
                <div className="flex flex-wrap items-center gap-4">
                  <input
                    type="text"
                    placeholder="Search products or suppliers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 min-w-50 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />

                  <select
                    value={selectedProduct}
                    onChange={(e) => setSelectedProduct(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    {productCategories.map(category => (
                      <option key={category} value={category}>
                        {category === 'all' ? 'All Categories' : category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Products Table */}
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-green-100 overflow-hidden">
                <div className="bg-linear-to-r from-green-50 to-emerald-50 px-6 py-4 border-b border-green-100">
                  <div className="grid grid-cols-6 gap-4 text-sm font-semibold text-gray-600">
                    <div className="col-span-1">PRODUCT</div>
                    <div className="col-span-1">CATEGORY</div>
                    <div className="col-span-1">PRICE</div>
                    <div className="col-span-1">SUPPLIER</div>
                    <div className="col-span-1">STOCK</div>
                    <div className="col-span-1 text-center">ACTIONS</div>
                  </div>
                </div>

                <div className="divide-y divide-green-100">
                  {loading ? (
                    <div className="px-6 py-8 text-center text-gray-500">Loading products...</div>
                  ) : filteredProducts.length === 0 ? (
                    <div className="px-6 py-8 text-center text-gray-500">No products found matching your criteria.</div>
                  ) : (
                    filteredProducts.map((product) => (
                      <div key={product.id} className="px-6 py-4 hover:bg-green-50/50 transition-colors">
                        <div className="grid grid-cols-6 gap-4 items-center">
                          <div className="col-span-1">
                            <div className="flex items-center gap-3">
                              {product.images && product.images.length > 0 ? (
                                <div className="w-12 h-12 rounded-lg overflow-hidden border border-green-100 flex-shrink-0">
                                  <img 
                                    src={product.images[0]} 
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              ) : (
                                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-xl flex-shrink-0">
                                  📦
                                </div>
                              )}
                              <div>
                                <p className="font-semibold text-gray-800">{product.name}</p>
                                <p className="text-xs text-gray-500 line-clamp-1">{product.description}</p>
                              </div>
                            </div>
                          </div>

                          <div className="col-span-1">
                            <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                              {product.category}
                            </span>
                          </div>

                          <div className="col-span-1">
                            <p className="font-semibold text-green-600">
                              KES {product.price.toLocaleString()}
                              <span className="text-xs text-gray-500 font-normal"> / {product.unit}</span>
                            </p>
                          </div>

                          <div className="col-span-1">
                            <p className="text-gray-800 font-medium">{product.supplier_name}</p>
                          </div>

                          <div className="col-span-1">
                            <p className={`text-sm ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                            </p>
                          </div>

                          <div className="col-span-1 flex items-center gap-2">
                            <button
                              onClick={() => handleOpenChat(product.dealer_user_id, product.supplier_name)}
                              className="flex-1 flex items-center gap-2 px-3 py-2 bg-linear-to-r from-green-500 to-emerald-600 text-white rounded-lg text-xs font-medium hover:from-green-600 hover:to-emerald-700 transition-all shadow-md active:scale-95 justify-center"
                            >
                              <span>💬</span>
                              Chat
                            </button>
                            {product.latitude && product.longitude && (
                              <button
                                onClick={() => handleViewOnMap(Number(product.latitude), Number(product.longitude))}
                                className="p-2 bg-white border border-green-600 text-green-600 rounded-lg hover:bg-green-50 transition-all shadow-sm active:scale-95"
                                title="View on Map"
                              >
                                📍
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="bg-gray-50 px-6 py-4 border-t border-green-100">
                  <p className="text-sm text-gray-500">
                    Showing {filteredProducts.length} of {products.length} products
                  </p>
                </div>
              </div>
            </>
          )}

          {/* Bottom Navigation */}
          <div className="border-t border-green-200 bg-white/50 backdrop-blur-sm rounded-2xl p-4 mt-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-8">
                <Link href="/farmer/dashboard" className="text-sm text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-1">
                  <span>📊</span> Dashboard
                </Link>
                <Link href="/farmer/market-trends" className="text-sm text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-1">
                  <span>📈</span> Market Trends
                </Link>
                <Link href="/farmer/suppliers" className="text-sm text-green-600 font-medium flex items-center gap-1">
                  <span>🤝</span> Suppliers
                </Link>
                <Link href="/farmer/alerts" className="text-sm text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-1">
                  <span>🔔</span> Alerts
                </Link>
              </div>
              <div className="text-sm text-gray-500">
                <span>© 2024 FarmSmart Kenya</span>
              </div>
            </div>
          </div>
        </div>

        <ChatModal 
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
          receiverId={activeReceiver.id}
          receiverName={activeReceiver.name}
        />
      </div>
    </ProtectedRoute>
  );
}