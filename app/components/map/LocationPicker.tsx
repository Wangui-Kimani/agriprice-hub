//LocationPicker.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';

// Dynamically import Leaflet only on the client side
let L: any;
if (typeof window !== 'undefined') {
  L = require('leaflet');
}

interface LocationPickerProps {
  onLocationSelect: (lat: number, lng: number, address: string) => void;
  initialLat?: number;
  initialLng?: number;
  initialAddress?: string;
}

export default function LocationPicker({
  onLocationSelect,
  initialLat = -15.3875,
  initialLng = 28.3228,
  initialAddress = '',
}: LocationPickerProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const [address, setAddress] = useState(initialAddress);
  const [latitude, setLatitude] = useState(initialLat);
  const [longitude, setLongitude] = useState(initialLng);
  const [loading, setLoading] = useState(false);

  // Initialize map
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    if (mapContainer.current && !map.current) {
      // Small delay to ensure container is rendered and has dimensions
      const timer = setTimeout(() => {
        if (!mapContainer.current) return;
        
        map.current = L.map(mapContainer.current).setView([initialLat, initialLng], 13);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(map.current);

        // Add initial marker
        markerRef.current = L.marker([initialLat, initialLng], {
          draggable: true,
          title: 'Your shop location',
        }).addTo(map.current);

        // Handle marker drag
        if (markerRef.current) {
          markerRef.current.on('dragend', () => {
            if (markerRef.current) {
              const latlng = markerRef.current.getLatLng();
              setLatitude(latlng.lat);
              setLongitude(latlng.lng);
              map.current?.setView([latlng.lat, latlng.lng], 13);
            }
          });
        }

        // Handle map click
        if (map.current) {
          map.current.on('click', (e: any) => {
            const { lat, lng } = e.latlng;
            setLatitude(lat);
            setLongitude(lng);

            if (markerRef.current) {
              markerRef.current.setLatLng([lat, lng]);
            }
          });
        }
        
        // Fix for Leaflet maps not rendering correctly in some containers
        setTimeout(() => {
          map.current?.invalidateSize();
        }, 100);
      }, 100);

      return () => {
        clearTimeout(timer);
        if (map.current) {
          map.current.remove();
          map.current = null;
        }
      };
    }
  }, [initialLat, initialLng]);

  // Get current location using Geolocation API
  const handleGetCurrentLocation = async () => {
    setLoading(true);
    try {
      if (!navigator.geolocation) {
        alert('Geolocation is not supported by this browser.');
        setLoading(false);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude: lat, longitude: lng } = position.coords;
          setLatitude(lat);
          setLongitude(lng);

          if (map.current && markerRef.current) {
            map.current.setView([lat, lng], 15);
            markerRef.current.setLatLng([lat, lng]);
          }

          // Try to get address from coordinates using reverse geocoding
          reverseGeocode(lat, lng);
          setLoading(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Unable to get your location. Please make sure location services are enabled.');
          setLoading(false);
        }
      );
    } catch (error) {
      console.error('Geolocation error:', error);
      setLoading(false);
    }
  };

  // Reverse geocoding using Nominatim (OpenStreetMap)
  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const data = await response.json();
      const addressText = data.address?.road
        ? `${data.address.road}, ${data.address.city || data.address.town || data.address.county}`
        : data.display_name;
      setAddress(addressText);
    } catch (error) {
      console.error('Geocoding error:', error);
    }
  };

  const handleSaveLocation = () => {
    onLocationSelect(latitude, longitude, address);
  };

  return (
    <div className="space-y-4">
      {/* Map Container */}
      <div
        ref={mapContainer}
        className="w-full h-96 rounded-xl border border-gray-300 shadow-md"
        style={{ zIndex: 1 }}
      />

      {/* Location Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Latitude
          </label>
          <input
            type="number"
            value={latitude.toFixed(6)}
            onChange={(e) => {
              const lat = parseFloat(e.target.value);
              if (!isNaN(lat)) {
                setLatitude(lat);
                if (map.current && markerRef.current) {
                  map.current.setView([lat, longitude], 13);
                  markerRef.current.setLatLng([lat, longitude]);
                }
              }
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            step="0.000001"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Longitude
          </label>
          <input
            type="number"
            value={longitude.toFixed(6)}
            onChange={(e) => {
              const lng = parseFloat(e.target.value);
              if (!isNaN(lng)) {
                setLongitude(lng);
                if (map.current && markerRef.current) {
                  map.current.setView([latitude, lng], 13);
                  markerRef.current.setLatLng([latitude, lng]);
                }
              }
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            step="0.000001"
          />
        </div>
      </div>

      {/* Address Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Address
        </label>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Enter shop address or click on map"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={handleGetCurrentLocation}
          disabled={loading}
          className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors ${
            loading
              ? 'bg-gray-400 text-white cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Getting location...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
              Get Current Location
            </>
          )}
        </button>

        <button
          onClick={handleSaveLocation}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Save Location
        </button>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>💡 Tip:</strong> You can click on the map to set a location, drag the marker to move it, or use the "Get Current Location" button to use your device's GPS.
        </p>
      </div>
    </div>
  );
}
