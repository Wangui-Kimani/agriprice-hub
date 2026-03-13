// @/components/Navbar.tsx
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from './contexts/AuthContext';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (path: string) => pathname === path;

  const handleLogout = async () => {
    try {
      await signOut();
      router.push('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <nav className="bg-green-700 text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-8">
            <Link href="/" className="text-xl font-bold flex items-center space-x-2">
              <span>🌾</span>
              <span>Agri Price</span>
            </Link>

            {/* Public Navigation Links - Only visible when NOT logged in */}
            {!user && (
              <div className="hidden md:flex items-center space-x-2">
                <Link 
                  href="/" 
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/') 
                      ? 'bg-green-800 text-white' 
                      : 'text-green-100 hover:bg-green-600 hover:text-white'
                  }`}
                >
                  Home
                </Link>
                <Link 
                  href="/about" 
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/about') 
                      ? 'bg-green-800 text-white' 
                      : 'text-green-100 hover:bg-green-600 hover:text-white'
                  }`}
                >
                  About
                </Link>
                <Link 
                  href="/contact" 
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/contact') 
                      ? 'bg-green-800 text-white' 
                      : 'text-green-100 hover:bg-green-600 hover:text-white'
                  }`}
                >
                  Contact
                </Link>
              </div>
            )}

            {/* Navigation Links - Only show when logged in */}
            {user && (
              <div className="hidden md:flex items-center space-x-2">
                {/* Home link for logged in users */}
                <Link 
                  href="/" 
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/') 
                      ? 'bg-green-800 text-white' 
                      : 'text-green-100 hover:bg-green-600 hover:text-white'
                  }`}
                >
                  Home
                </Link>

                {/* Officer Links - Dashboard, Price Submission, Price Management, Officer Market Prices */}
                {user.role === 'officer' && (
                  <>
                    <Link 
                      href="/officerdashboard" 
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive('/officerdashboard') 
                          ? 'bg-green-800 text-white' 
                          : 'text-green-100 hover:bg-green-600 hover:text-white'
                      }`}
                    >
                      Dashboard
                    </Link>
                    <Link 
                      href="/price-submission" 
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive('/price-submission') 
                          ? 'bg-green-800 text-white' 
                          : 'text-green-100 hover:bg-green-600 hover:text-white'
                      }`}
                    >
                      Price Submission
                    </Link>
                    <Link 
                      href="/price-management" 
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive('/price-management') 
                          ? 'bg-green-800 text-white' 
                          : 'text-green-100 hover:bg-green-600 hover:text-white'
                      }`}
                    >
                      Price Management
                    </Link>
                  </>
                )}

                {/* Dealer Links */}
                {user.role === 'dealer' && (
                  <>
                    <Link 
                      href="/agrodealer-dashboard" 
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive('/agrodealer-dashboard') 
                          ? 'bg-green-800 text-white' 
                          : 'text-green-100 hover:bg-green-600 hover:text-white'
                      }`}
                    >
                      Dashboard
                    </Link>
                    <Link 
                      href="/agrodealer/profile" 
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive('/agrodealer/profile') 
                          ? 'bg-green-800 text-white' 
                          : 'text-green-100 hover:bg-green-600 hover:text-white'
                      }`}
                    >
                      Profile
                    </Link>
                    <Link 
                      href="/agrodealer/inventory" 
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive('/agrodealer/inventory') 
                          ? 'bg-green-800 text-white' 
                          : 'text-green-100 hover:bg-green-600 hover:text-white'
                      }`}
                    >
                      Inventory
                    </Link>
                  </>
                )}

                {/* Farmer Links - Dashboard, Farmer Market Prices, Suppliers */}
                {user.role === 'farmer' && (
                  <>
                    <Link 
                      href="/farmer/dashboard" 
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive('/farmer/dashboard') 
                          ? 'bg-green-800 text-white' 
                          : 'text-green-100 hover:bg-green-600 hover:text-white'
                      }`}
                    >
                      Dashboard
                    </Link>
                    <Link 
                      href="/farmer/market-prices" 
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive('/farmer/market-prices') 
                          ? 'bg-green-800 text-white' 
                          : 'text-green-100 hover:bg-green-600 hover:text-white'
                      }`}
                    >
                      Market Prices
                    </Link>
                    <Link 
                      href="/farmer/suppliers" 
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive('/farmer/suppliers') 
                          ? 'bg-green-800 text-white' 
                          : 'text-green-100 hover:bg-green-600 hover:text-white'
                      }`}
                    >
                      Suppliers
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* User Menu and Auth Buttons */}
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <div className="text-sm text-green-100 hidden md:block">
                  <span>Welcome, </span>
                  <span className="font-semibold text-white">
                    {user.full_name || user.email}
                  </span>
                  <span className="ml-1 text-xs bg-green-600 px-2 py-1 rounded-full">
                    {user.role}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-white text-green-700 hover:bg-green-50 px-4 py-2 rounded-md text-sm font-medium transition-colors shadow-sm"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-green-100 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="bg-white text-green-700 hover:bg-green-50 px-4 py-2 rounded-md text-sm font-medium transition-colors shadow-sm"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}