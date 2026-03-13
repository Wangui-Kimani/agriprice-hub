//ShopLocationMap.tsx
'use client';

import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

// Dynamically import Leaflet only on the client side
let L: any;
if (typeof window !== 'undefined') {
  L = require('leaflet');
}

interface ShopLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  address: string;
  phone?: string;
  products?: string[];
}

interface ShopLocationsMapProps {
  shops: ShopLocation[];
  centerLat?: number;
  centerLng?: number;
  zoom?: number;
  onShopClick?: (shop: ShopLocation) => void;
}

// Custom icon for shop markers
const createShopIcon = (isCurrent: boolean = false) => {
  if (typeof window === 'undefined' || !L) return null;

  return L.divIcon({
    html: `
      <div class="flex flex-col items-center">
        <div class="${isCurrent ? 'bg-green-600' : 'bg-blue-600'} text-white rounded-full p-3 shadow-lg border-4 border-white transform -translate-y-1/2">
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" />
          </svg>
        </div>
      </div>
    `,
    className: 'shop-marker',
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40],
  });
};

export default function ShopLocationsMap({
  shops,
  centerLat = -1.286389,
  centerLng = 36.817223,
  zoom = 11,
  onShopClick,
}: ShopLocationsMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<number, L.Marker>>(new Map());

  useEffect(() => {
    if (map.current && centerLat && centerLng) {
      map.current.setView([centerLat, centerLng], zoom);
      
      // Also try to find a marker at this location and open its popup
      const shop = shops.find(s => s.latitude === centerLat && s.longitude === centerLng);
      if (shop) {
        const marker = markersRef.current.get(shop.id);
        if (marker) {
          marker.openPopup();
        }
      }
    }
  }, [centerLat, centerLng, zoom, shops]);

  useEffect(() => {
    if (typeof window === 'undefined' || !L) return;

    if (mapContainer.current && !map.current) {
      // Small delay to ensure container is rendered and has dimensions
      const timer = setTimeout(() => {
        if (!mapContainer.current) return;

        // Initialize map
        map.current = L.map(mapContainer.current).setView([centerLat, centerLng], zoom);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(map.current);

        // Add shop markers
        shops.forEach((shop) => {
          if (map.current) {
            const popup = L.popup({
              maxWidth: 320,
              className: 'custom-popup',
            }).setContent(`
              <div class="p-5">
                <div class="flex items-center gap-3 mb-4">
                  <div class="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-xl">📍</div>
                  <div>
                    <h3 class="font-bold text-lg text-gray-800 leading-tight">${shop.name}</h3>
                    <span class="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold uppercase">Verified Shop</span>
                  </div>
                </div>
                
                <div class="space-y-3">
                  <div class="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <p class="text-sm font-medium text-gray-800">${shop.address}</p>
                    <div class="mt-2 flex items-center gap-4 text-[10px] text-gray-500 font-mono">
                      <span>LAT: ${Number(shop.latitude).toFixed(6)}</span>
                      <span>LNG: ${Number(shop.longitude).toFixed(6)}</span>
                    </div>
                  </div>

                  ${shop.phone ? `
                    <div class="flex items-center gap-2 text-sm text-gray-600">
                      <span class="text-lg">📞</span>
                      <span class="font-medium">${shop.phone}</span>
                    </div>
                  ` : ''}

                  ${shop.products && shop.products.length > 0 ? `
                    <div class="pt-2">
                      <p class="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wider">Top Products</p>
                      <div class="flex flex-wrap gap-1">
                        ${shop.products.slice(0, 3).map(p => `<span class="bg-emerald-50 text-emerald-700 text-[10px] px-2 py-1 rounded-lg border border-emerald-100 font-medium">${p}</span>`).join('')}
                      </div>
                    </div>
                  ` : ''}
                </div>

                <div class="flex gap-2 mt-5">
                  <a 
                    href="https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    class="flex-1 bg-linear-to-r from-green-600 to-emerald-600 text-white py-2.5 rounded-xl font-bold hover:shadow-lg transition-all text-center text-xs flex items-center justify-center gap-2"
                  >
                    <span>🧭</span>
                    Get Directions
                  </a>
                </div>
              </div>
            `);

            const marker = L.marker([shop.latitude, shop.longitude], {
              icon: createShopIcon(),
              title: shop.name,
            })
              .bindPopup(popup)
              .addTo(map.current);

            marker.on('click', () => {
              if (onShopClick) {
                onShopClick(shop);
              }
            });

            markersRef.current.set(shop.id, marker);
          }
        });

        // Fit bounds if multiple shops
        if (shops.length > 1 && map.current) {
          const group = new L.FeatureGroup(Array.from(markersRef.current.values()));
          map.current.fitBounds(group.getBounds().pad(0.1));
        }

        // Fix for Leaflet maps not rendering correctly
        setTimeout(() => {
          map.current?.invalidateSize();
        }, 100);
      }, 100);

      return () => {
        clearTimeout(timer);
        if (map.current) {
          map.current.remove();
          map.current = null;
          markersRef.current.clear();
        }
      };
    }
  }, [shops, centerLat, centerLng, zoom, onShopClick]);
  return (
    <div className="space-y-6">
      {/* Map Container */}
      <div
        ref={mapContainer}
        className="w-full h-[450px] rounded-3xl border-4 border-white shadow-2xl overflow-hidden relative"
        style={{ zIndex: 1 }}
      >
        <div className="absolute top-4 right-4 z-[1000] bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl shadow-lg border border-green-100 pointer-events-none">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <span className="text-xs font-bold text-gray-700">GPS Active</span>
          </div>
        </div>
      </div>

      {/* Shop List */}
      <div>
        <div className="flex items-center justify-between mb-4 px-2">
          <h3 className="font-bold text-xl text-gray-800 flex items-center gap-2">
            <span>🏪</span>
            Agrodealers Nearby
          </h3>
          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">
            {shops.length} Locations
          </span>
        </div>

        {shops.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {shops.map((shop) => (
              <div
                key={shop.id}
                onClick={() => {
                  if (map.current) {
                    map.current.setView([shop.latitude, shop.longitude], 15);
                    const marker = markersRef.current.get(shop.id);
                    if (marker) {
                      marker.openPopup();
                    }
                  }
                  if (onShopClick) {
                    onShopClick(shop);
                  }
                }}
                className="bg-white/80 backdrop-blur-sm p-5 rounded-3xl border border-green-50 hover:border-green-500 hover:bg-white hover:shadow-xl cursor-pointer transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">📍</div>
                  <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-lg uppercase tracking-wider">
                    Open Now
                  </span>
                </div>
                
                <h4 className="font-bold text-lg text-gray-800 mb-1 group-hover:text-green-600 transition-colors">{shop.name}</h4>
                <p className="text-sm text-gray-500 mb-4 line-clamp-2">{shop.address}</p>
                
                <div className="bg-gray-50 rounded-2xl p-3 mb-4 space-y-1 border border-gray-100">
                  <div className="flex items-center justify-between text-[10px] font-mono text-gray-400">
                    <span>LATITUDE</span>
                    <span className="text-gray-600">{Number(shop.latitude).toFixed(6)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-gray-400">
                    <span>LONGITUDE</span>
                    <span className="text-gray-600">{Number(shop.longitude).toFixed(6)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {shop.products?.slice(0, 3).map((_, i) => (
                      <div key={i} className="w-6 h-6 rounded-full bg-linear-to-br from-green-400 to-emerald-500 border-2 border-white flex items-center justify-center text-[10px] text-white font-bold">
                        {i + 1}
                      </div>
                    ))}
                  </div>
                  <a 
                    href={`https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-2 text-xs font-bold text-green-600 hover:text-green-700 bg-green-50 px-3 py-2 rounded-xl transition-colors"
                  >
                    <span>🧭</span>
                    <span>Navigate</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white/50 backdrop-blur-sm rounded-3xl border-2 border-dashed border-gray-200 py-12 text-center">
            <p className="text-gray-400 italic">No agrodealers found in this area</p>
          </div>
        )}
      </div>

      {/* Info Legend */}
      <div className="bg-linear-to-r from-blue-600 to-indigo-600 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
        <div className="relative flex items-center gap-4">
          <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-2xl">💡</div>
          <div>
            <h4 className="font-bold text-lg">Pro Tip for Farmers</h4>
            <p className="text-blue-100 text-sm">Click on any shop card to center it on the map and view full details. Use the "Navigate" button to open Google Maps directly.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
