// Backend client for the public /tools page (Vehicle RC + e-Challan lookup,
// gated behind login). Same production API the mobile app uses
// (functions/src/routes/auth.ts, vehicles.ts, challan.ts) - this page is
// public, so the URL is hardcoded rather than env-driven (same reasoning as
// SharedSpotPage.tsx).
const API_BASE = 'https://asia-south1-parkbnb-india.cloudfunctions.net/apiMumbai/api/v1';

const ACCESS_TOKEN_KEY = 'parkbnb_tools_access_token';
const REFRESH_TOKEN_KEY = 'parkbnb_tools_refresh_token';
const USER_KEY = 'parkbnb_tools_user';

export interface ToolsUser {
  id: string;
  name: string;
  email: string | null;
  phoneNumber: string | null;
  avatar?: string;
}

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: ToolsUser;
}

function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

function storeSession(data: AuthResponse) {
  localStorage.setItem(ACCESS_TOKEN_KEY, data.accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
}

async function request<T>(path: string, options: RequestInit = {}, retry = true): Promise<T> {
  const token = getAccessToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (res.status === 401 && retry && getRefreshToken()) {
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      return request<T>(path, options, false);
    }
    toolsApi.logout();
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

async function tryRefreshToken(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    localStorage.setItem(ACCESS_TOKEN_KEY, data.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
    return true;
  } catch {
    return false;
  }
}

export interface VehicleRcResult {
  vehicleNumber: string;
  ownerNameMasked: string;
  make?: string;
  model?: string;
  variant?: string;
  fuelType: string;
  vehicleClass: string;
  rto: string;
  color: string;
  registrationDate: string;
  rcStatus: string;
  insurance: { provider: string; validUntil: string; status: string };
  puc: { certificateNumberMasked: string; validUntil?: string };
}

export interface ChallanRecord {
  challanNumber?: string;
  offenseDate?: string;
  amount?: number;
  status?: string;
  [key: string]: unknown;
}

export const toolsApi = {
  getCurrentUser(): ToolsUser | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  isLoggedIn(): boolean {
    return !!getAccessToken();
  },

  logout() {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  // --- Email OTP ---
  async requestEmailOtp(email: string): Promise<void> {
    await request('/auth/email/otp', {
      method: 'POST',
      body: JSON.stringify({ email, clientName: 'ParkBnB Web Tools' }),
    });
  },
  async verifyEmailOtp(email: string, otp: string): Promise<ToolsUser> {
    const data = await request<AuthResponse>('/auth/email/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });
    storeSession(data);
    return data.user;
  },

  // --- WhatsApp OTP (shares the phone-OTP store/verify endpoint; /auth/login
  // with sendWhatsApp:true is the one that actually attempts real WhatsApp
  // delivery, unlike the otherwise-identical dedicated /auth/whatsapp/otp route) ---
  async requestWhatsappOtp(phoneNumber: string): Promise<void> {
    await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber, countryCode: '+91', sendWhatsApp: true, clientName: 'ParkBnB Web Tools' }),
    });
  },
  async verifyWhatsappOtp(phoneNumber: string, otp: string): Promise<ToolsUser> {
    const data = await request<AuthResponse>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber, countryCode: '+91', otp }),
    });
    storeSession(data);
    return data.user;
  },

  // --- Google Sign-In (ID token from Google Identity Services on the page) ---
  async loginWithGoogle(idToken: string): Promise<ToolsUser> {
    const data = await request<AuthResponse>('/auth/social/google', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });
    storeSession(data);
    return data.user;
  },

  // --- Vehicle RC lookup ---
  async searchVehicleRc(vehicleNumber: string): Promise<VehicleRcResult> {
    return request<VehicleRcResult>('/vehicles/rc/search', {
      method: 'POST',
      body: JSON.stringify({ vehicleNumber }),
    });
  },

  // --- e-Challan lookup ---
  async lookupChallans(vehicleNumber: string): Promise<{ vehicleNumber: string; challans: ChallanRecord[]; source: string }> {
    return request(`/challan/lookup/${encodeURIComponent(vehicleNumber)}`);
  },
};
