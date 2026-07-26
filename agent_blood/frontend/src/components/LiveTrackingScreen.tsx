import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { FiMapPin, FiClock, FiCheckCircle } from 'react-icons/fi';
import { AppHeader } from './AppHeader';

// Fix Leaflet default marker icon
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = defaultIcon;

interface TrackingData {
  donorLocation: [number, number];
  hospitalLocation: [number, number];
  eta: number; // in minutes
  status: string;
  donorName: string;
}

export const LiveTrackingScreen: React.FC = () => {
  const { requestId } = useParams<{ requestId: string }>();
  const [tracking, setTracking] = useState<TrackingData>({
    donorLocation: [28.6139, 77.2090],
    hospitalLocation: [28.5355, 77.3910],
    eta: 12,
    status: 'on_the_way',
    donorName: 'John Doe',
  });

  const [updates, setUpdates] = useState<string[]>([]);

  useEffect(() => {
    // Simulate WebSocket connection and location updates
    const simulateUpdates = () => {
      setUpdates((prev) => [
        ...prev,
        `${new Date().toLocaleTimeString()} - Donor on the way`,
      ]);

      // Simulate location movement
      const interval = setInterval(() => {
        setTracking((prev) => ({
          ...prev,
          donorLocation: [
            prev.donorLocation[0] + (Math.random() - 0.5) * 0.01,
            prev.donorLocation[1] + (Math.random() - 0.5) * 0.01,
          ],
          eta: Math.max(0, prev.eta - 1),
        }));
      }, 5000);

      return interval;
    };

    const interval = simulateUpdates();
    return () => clearInterval(interval);
  }, [requestId]);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <AppHeader activeLabel="My Requests" />
      {/* Map Section */}
      <div className="flex-1 relative">
        <MapContainer
          center={[28.5747, 77.3370] as any}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; OpenStreetMap contributors'
          />

          {/* Hospital Marker */}
          <Marker position={tracking.hospitalLocation}>
            <Popup>Hospital Location</Popup>
          </Marker>

          {/* Donor Marker */}
          <Marker position={tracking.donorLocation}>
            <Popup>{tracking.donorName} - Donor</Popup>
          </Marker>
        </MapContainer>

        {/* ETA Card - Overlay */}
        <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-4 max-w-xs">
          <div className="flex items-center gap-3">
            <FiClock className="text-blue-600 text-2xl" />
            <div>
              <p className="text-xs text-gray-500">Estimated Time</p>
              <p className="text-2xl font-bold text-gray-800">{tracking.eta} min</p>
            </div>
          </div>
        </div>
      </div>

      {/* Status Panel */}
      <div className="bg-white shadow-lg border-t border-gray-200">
        <div className="max-w-4xl mx-auto p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{tracking.donorName}</h2>
              <p className="text-gray-600 flex items-center gap-2 mt-1">
                <FiCheckCircle className="text-green-600" /> On the way to hospital
              </p>
            </div>
            <div className="text-right">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition duration-200">
                Contact Donor
              </button>
            </div>
          </div>

          {/* Updates Timeline */}
          <div className="max-h-32 overflow-y-auto bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <FiMapPin /> Live Updates
            </h3>
            <div className="space-y-2">
              {updates.map((update, idx) => (
                <p key={idx} className="text-sm text-gray-600">
                  • {update}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
