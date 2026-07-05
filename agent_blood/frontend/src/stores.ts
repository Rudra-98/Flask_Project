import { create } from 'zustand';

interface AuthStore {
  token: string | null;
  userId: string | null;
  userName: string | null;
  login: (token: string, userId: string, userName?: string) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  token: localStorage.getItem('access_token'),
  userId: localStorage.getItem('user_id'),
  userName: localStorage.getItem('user_name'),
  
  login: (token, userId, userName = '') => {
    localStorage.setItem('access_token', token);
    localStorage.setItem('user_id', userId);
    localStorage.setItem('user_name', userName);
    set({ token, userId, userName });
  },
  
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_name');
    set({ token: null, userId: null, userName: null });
  },
  
  isAuthenticated: () => !!get().token,
}));

interface LocationStore {
  latitude: number | null;
  longitude: number | null;
  city: string | null;
  setLocation: (lat: number, lon: number, city: string) => void;
}

export const useLocationStore = create<LocationStore>((set) => ({
  latitude: null,
  longitude: null,
  city: null,
  setLocation: (lat, lon, city) => set({ latitude: lat, longitude: lon, city }),
}));

interface RequestStore {
  requestId: string | null;
  requestStatus: string | null;
  selectedDonor: any | null;
  setRequest: (id: string, status: string) => void;
  setSelectedDonor: (donor: any) => void;
}

export const useRequestStore = create<RequestStore>((set) => ({
  requestId: null,
  requestStatus: null,
  selectedDonor: null,
  setRequest: (id, status) => set({ requestId: id, requestStatus: status }),
  setSelectedDonor: (donor) => set({ selectedDonor: donor }),
}));
