import React, { useState, useRef, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { FiMapPin, FiSearch, FiLoader, FiAlertCircle } from 'react-icons/fi';

interface Location {
  address: string;
  latitude: number;
  longitude: number;
}

interface Suggestion {
  id: string;
  address: string;
  lat: number;
  lon: number;
}

interface EnhancedLocationSelectorProps {
  onLocationSelect: (lat: number, lon: number, address: string) => void;
  initialLocation?: Location;
}

// Fix Leaflet icon issue
const defaultIcon = L.icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  iconRetinaUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.setIcon(defaultIcon);

const DraggableMarker: React.FC<{
  position: [number, number];
  onDragEnd: (lat: number, lon: number) => void;
}> = ({ position, onDragEnd }) => {
  const markerRef = useRef<L.Marker | null>(null);

  useMapEvents({
    click: (e) => {
      const { lat, lng } = e.latlng;
      onDragEnd(lat, lng);
    },
  });

  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.setLatLng(position);
    }
  }, [position]);

  const handleDragEnd = () => {
    if (markerRef.current) {
      const { lat, lng } = markerRef.current.getLatLng();
      onDragEnd(lat, lng);
    }
  };

  return (
    <Marker
      ref={markerRef}
      position={position}
      draggable
      eventHandlers={{ dragend: handleDragEnd }}
      icon={defaultIcon}
    />
  );
};

export const EnhancedLocationSelector: React.FC<EnhancedLocationSelectorProps> = ({
  onLocationSelect,
  initialLocation = { address: '', latitude: 28.6139, longitude: 77.209 },
}) => {
  const [location, setLocation] = useState<Location>(initialLocation);
  const [searchInput, setSearchInput] = useState(initialLocation.address);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Reverse geocode coordinates to get address
  const reverseGeocode = async (lat: number, lon: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
      );
      const data = await response.json();
      return data.address?.substring(0, 100) || `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
    } catch (err) {
      console.error('Reverse geocoding failed:', err);
      return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
    }
  };

  // Get user's current location
  const handleUseCurrentLocation = () => {
    setLocationLoading(true);
    setError('');

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const address = await reverseGeocode(latitude, longitude);
        setLocation({ address, latitude, longitude });
        setSearchInput(address);
        onLocationSelect(latitude, longitude, address);
        setLocationLoading(false);
      },
      (err) => {
        console.error('Geolocation error:', err);
        if (err.code === 1) {
          setError('Location permission denied. Please enable location access.');
        } else if (err.code === 2) {
          setError('Location unavailable. Please try again.');
        } else {
          setError('Failed to get your location.');
        }
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  // Search for locations using Nominatim
  const handleSearch = async (query: string) => {
    setSearchInput(query);
    setError('');

    if (query.length < 3) {
      setSuggestions([]);
      return;
    }

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    setLoading(true);

    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            query
          )}&limit=8`
        );
        const data = await response.json();

        if (data && data.length > 0) {
          const results: Suggestion[] = data.map((item: any) => ({
            id: item.osm_id,
            address: item.display_name?.substring(0, 100) || item.name,
            lat: parseFloat(item.lat),
            lon: parseFloat(item.lon),
          }));
          setSuggestions(results);
          setShowSuggestions(true);
        } else {
          setSuggestions([]);
          setError('No locations found. Try a different search.');
        }
      } catch (err) {
        console.error('Search error:', err);
        setError('Failed to search locations. Please try again.');
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 300);
  };

  // Select a suggestion
  const handleSelectSuggestion = (suggestion: Suggestion) => {
    setLocation({
      address: suggestion.address,
      latitude: suggestion.lat,
      longitude: suggestion.lon,
    });
    setSearchInput(suggestion.address);
    setSuggestions([]);
    setShowSuggestions(false);
    onLocationSelect(suggestion.lat, suggestion.lon, suggestion.address);
  };

  // Handle marker drag or map click
  const handleLocationChange = async (lat: number, lon: number) => {
    const address = await reverseGeocode(lat, lon);
    setLocation({ address, latitude: lat, longitude: lon });
    setSearchInput(address);
    onLocationSelect(lat, lon, address);
  };

  return (
    <div className="space-y-4">
      {/* Search Input */}
      <div className="relative">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Hospital Location *
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            <FiMapPin />
          </div>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            placeholder="Search for hospital, landmark, or address..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {loading && <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <FiLoader className="animate-spin text-blue-500" />
          </div>}
        </div>

        {/* Suggestions Dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50 max-h-64 overflow-y-auto">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion.id}
                type="button"
                onClick={() => handleSelectSuggestion(suggestion)}
                className="w-full text-left px-4 py-3 hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition"
              >
                <p className="font-medium text-gray-800 text-sm">{suggestion.address}</p>
                <p className="text-xs text-gray-500">
                  {suggestion.lat.toFixed(4)}, {suggestion.lon.toFixed(4)}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Use Current Location Button */}
      <button
        type="button"
        onClick={handleUseCurrentLocation}
        disabled={locationLoading}
        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition disabled:bg-gray-400"
      >
        {locationLoading ? (
          <>
            <FiLoader className="animate-spin" /> Getting location...
          </>
        ) : (
          <>
            <FiMapPin /> Use My Current Location
          </>
        )}
      </button>

      {/* Error Message */}
      {error && (
        <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
          <FiAlertCircle className="text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Map */}
      <div className="border border-gray-300 rounded-lg overflow-hidden h-64">
        <MapContainer
          center={[location.latitude, location.longitude]}
          zoom={15}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          <DraggableMarker
            position={[location.latitude, location.longitude]}
            onDragEnd={handleLocationChange}
          />
        </MapContainer>
      </div>

      {/* Selected Location Display */}
      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm font-medium text-gray-700 mb-1">Selected Location:</p>
        <p className="text-sm text-gray-600 mb-2">{location.address}</p>
        <p className="text-xs text-gray-500">
          Coordinates: {location.latitude.toFixed(4)}°, {location.longitude.toFixed(4)}°
        </p>
      </div>
    </div>
  );
};
