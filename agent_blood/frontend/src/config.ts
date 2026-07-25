// Empty base URL → axios uses relative paths → vite proxy (dev) or nginx (prod) routes to backend.
export const API_BASE_URL = '';

// Build WebSocket URL dynamically from the current browser origin so the
// vite proxy (dev) or nginx (prod) can forward /ws/* to the backend.
const _wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
export const WS_URL = `${_wsProto}//${window.location.host}`;

// Google Maps API Key
export const GOOGLE_MAPS_API_KEY = (import.meta as any).env.VITE_GOOGLE_MAPS_API_KEY || '';

// Blood groups
export const BLOOD_GROUPS = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

// Urgency levels
export const URGENCY_LEVELS = ['critical', 'urgent', 'planned'];

// API Endpoints
export const API_ENDPOINTS = {
  // Donor
  DONOR_REGISTER: '/api/donors/register',
  DONOR_LOGIN: '/api/donors/login',
  DONOR_PROFILE: '/api/donors/profile',
  DONOR_AVAILABILITY: '/api/donors/{id}/availability',
  
  // Requests
  CREATE_REQUEST: '/api/requests/create',
  GET_COMPATIBLE_DONORS: '/api/requests/{id}/donors',
  NOTIFY_DONOR: '/api/requests/{id}/notify',
  CONFIRM_DONOR: '/api/requests/{id}/confirm',
  CANCEL_REQUEST: '/api/requests/{id}/cancel',
  
  // Donor Responses
  ACCEPT_REQUEST: '/api/donors/{id}/accept/{request_id}',
  DECLINE_REQUEST: '/api/donors/{id}/decline/{request_id}',
};
