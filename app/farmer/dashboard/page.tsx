// app/farmer/dashboard/page.tsx
'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/components/contexts/AuthContext';
import Link from 'next/link';

interface MarketPrice {
  id: number;
  commodity: string;
  price: string;
  unit: string;
  market: string;
  trend: 'up' | 'down' | 'stable';
  change: number;
  lastUpdate: string;
}

export default function FarmerDashboard() {
  const { user } = useAuth();
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const regions = [
    { id: 'all', name: 'All Regions' },
    { id: 'nairobi', name: 'Nairobi' },
    { id: 'central', name: 'Central' },
    { id: 'rift', name: 'Rift Valley' },
    { id: 'eastern', name: 'Eastern' },
    { id: 'western', name: 'Western' }
  ];

  const formattedDate = currentTime.toLocaleDateString('en-KE', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const formattedTime = currentTime.toLocaleTimeString('en-KE', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <ProtectedRoute allowedRoles={['farmer']}>
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        {/* Header with farm theme */}
        <header className="bg-white/80 backdrop-blur-md border-b border-green-100 shadow-sm sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-20">
              <div className="flex items-center space-x-4">
                <div className="h-12 w-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl shadow-lg flex items-center justify-center">
                  <span className="text-2xl">🌾</span>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-green-700 to-emerald-700 bg-clip-text text-transparent">
                    FarmSmart Kenya
                  </h1>
                  <span className="text-sm text-green-600 font-medium">Farmer&apos;s Intelligence Dashboard</span>
                </div>
              </div>
              <div className="flex items-center space-x-6">
                <div className="text-right">
                  <p className="text-sm text-gray-500">Welcome back,</p>
                  <p className="text-base font-semibold text-gray-800">{user?.full_name || 'Farmer'}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 shadow-lg flex items-center justify-center text-white font-bold text-lg">
                  {user?.full_name?.charAt(0) || user?.email?.charAt(0) || 'F'}
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Welcome Banner */}
          <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-green-500 to-emerald-600 p-8 text-white shadow-xl">
            <div className="absolute top-0 right-0 -mt-10 -mr-10 h-40 w-40 rounded-full bg-white/10 blur-2xl"></div>
            <div className="absolute bottom-0 left-0 -mb-10 -ml-10 h-40 w-40 rounded-full bg-black/10 blur-2xl"></div>
            
            <div className="relative">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-4xl">🌱</span>
                <h2 className="text-3xl font-bold">Welcome Back, Farmer!</h2>
              </div>
              <p className="text-xl text-green-100 max-w-2xl">
                Your personalized agricultural intelligence dashboard with real-time market insights
              </p>
              
              {/* Weather Widget */}
              <div className="mt-6 flex items-center gap-6 text-sm text-green-100">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">☀️</span>
                  <div>
                    <p className="font-medium">Nairobi Region</p>
                    <p className="text-green-200">28°C | Partly Cloudy</p>
                  </div>
                </div>
                <div className="h-8 w-px bg-green-300/30"></div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🌧️</span>
                  <div>
                    <p className="font-medium">Rain Chance</p>
                    <p className="text-green-200">40% this evening</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Region Selector */}
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-600">Filter by region:</span>
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="text-sm border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
              >
                {regions.map(region => (
                  <option key={region.id} value={region.id}>{region.name}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span className="inline-block h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
              <span>Updated hourly</span>
              <span className="mx-2">•</span>
              <span>{formattedTime}</span>
            </div>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Quick Stats Sidebar - Spans full width on mobile, 3 columns on large screens */}
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Weather Card */}
              <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl shadow-lg p-6 text-white">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <span>🌤️</span>
                  Weather Forecast
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Today</span>
                    <div className="flex items-center gap-3">
                      <span>☀️ 28°C</span>
                      <span className="text-blue-200">Light breeze</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Tomorrow</span>
                    <div className="flex items-center gap-3">
                      <span>⛅ 26°C</span>
                      <span className="text-blue-200">20% rain</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Wednesday</span>
                    <div className="flex items-center gap-3">
                      <span>🌧️ 23°C</span>
                      <span className="text-blue-200">60% rain</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Farming Tips Card */}
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl shadow-lg p-6 text-white">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <span>🌱</span>
                  Farming Tips
                </h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="text-green-200">•</span>
                    <p className="text-sm">Best time to plant maize: Coming week</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-green-200">•</span>
                    <p className="text-sm">Fertilizer prices expected to drop by 5%</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-green-200">•</span>
                    <p className="text-sm">Dairy farmers: Milk demand up this season</p>
                  </div>
                </div>
              </div>

              {/* Market Summary Card */}
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-green-100 p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span>📊</span>
                  Market Summary
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Highest price</span>
                    <span className="font-semibold text-gray-800">Beans (KES 6,800)</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Lowest price</span>
                    <span className="font-semibold text-gray-800">Milk (KES 55/L)</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Trending ↑</span>
                    <span className="font-semibold text-green-600">Beans (+2.5%)</span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-green-100">
                    <span className="text-sm text-gray-600">Market activity</span>
                    <span className="text-sm bg-green-100 text-green-700 px-2 py-1 rounded-full">High demand</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Features Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-md border border-green-100 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-4 mb-4">
                <div className="h-12 w-12 bg-green-100 rounded-xl flex items-center justify-center text-2xl">
                  📅
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Planting Calendar</h4>
                  <p className="text-sm text-gray-600">Optimal planting times</p>
                </div>
              </div>
              <p className="text-sm text-gray-600">Maize: Next 2 weeks • Beans: Ready for harvest</p>
            </div>

            <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-md border border-green-100 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-4 mb-4">
                <div className="h-12 w-12 bg-green-100 rounded-xl flex items-center justify-center text-2xl">
                  💧
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Irrigation Alert</h4>
                  <p className="text-sm text-gray-600">Water requirements</p>
                </div>
              </div>
              <p className="text-sm text-gray-600">Low rainfall expected • Increase irrigation by 20%</p>
            </div>

            <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-md border border-green-100 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-4 mb-4">
                <div className="h-12 w-12 bg-green-100 rounded-xl flex items-center justify-center text-2xl">
                  🤝
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Co-op Updates</h4>
                  <p className="text-sm text-gray-600">Farmer cooperative</p>
                </div>
              </div>
              <p className="text-sm text-gray-600">Monthly meeting: Friday 3pm • New subsidy program</p>
            </div>
          </div>

          {/* Bottom Navigation */}
          <div className="border-t border-green-200 bg-white/50 backdrop-blur-sm rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-8">
                <Link href="/farmer/dashboard" className="text-sm text-green-600 font-medium flex items-center gap-1">
                  <span>📊</span> Dashboard
                </Link>
                <Link href="/farmer/market" className="text-sm text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-1">
                  <span>💰</span> Market
                </Link>
                <Link href="/farmer/calendar" className="text-sm text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-1">
                  <span>📅</span> Calendar
                </Link>
                <Link href="/farmer/resources" className="text-sm text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-1">
                  <span>🌱</span> Resources
                </Link>
              </div>
              <div className="text-sm text-gray-500 flex items-center gap-4">
                <span>© 2024 FarmSmart Kenya</span>
                <span className="w-1 h-1 bg-green-300 rounded-full"></span>
                <span>{formattedDate}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom scrollbar styles */}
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
      `}</style>
    </ProtectedRoute>
  );
} 