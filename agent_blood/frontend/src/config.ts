export const API_BASE_URL = (import.meta as any).env.DEV ? 'http://localhost:8000' : '/api';
export const WS_URL = (import.meta as any).env.DEV ? 'ws://localhost:8000' : 'wss://api.yourdomain.com';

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
