import type {
  AdminOverviewStats,
  BookingRecord,
  CabFareQuote,
  CabTripType,
  CabVehicle,
  DarshanGuide,
  HotelRoom,
  PilgrimProfile,
  PortalSettings,
  SSDCounterLog,
  TempleInfo,
} from '../types/domain';

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  authRegister: (payload: { name: string; email: string; phone: string; password: string }) =>
    requestJson<{ token: string; user: PilgrimProfile }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  authLogin: (payload: { email: string; password: string }) =>
    requestJson<{ token: string; user: PilgrimProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  authMe: (token: string) =>
    requestJson<{ user: PilgrimProfile }>('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  bootstrap: () =>
    requestJson<{
      settings: PortalSettings;
      darshanGuides: DarshanGuide[];
      ssdCounters: SSDCounterLog[];
      rooms: HotelRoom[];
      cabs: CabVehicle[];
      temples: TempleInfo[];
    }>('/api/bootstrap'),

  getDarshanInfo: () =>
    requestJson<{
      settings: PortalSettings;
      guides: DarshanGuide[];
      disclaimerEn: string;
      disclaimerTe: string;
    }>('/api/ttd/darshan-info'),

  getSsdStatus: () =>
    requestJson<{ settings: PortalSettings; counters: SSDCounterLog[] }>('/api/ttd/ssd-status'),

  getRooms: (params?: { ac?: string; minGuests?: number; maxPrice?: number }) => {
    const q = new URLSearchParams();
    if (params?.ac) q.set('ac', params.ac);
    if (params?.minGuests) q.set('minGuests', String(params.minGuests));
    if (params?.maxPrice) q.set('maxPrice', String(params.maxPrice));
    const qs = q.toString();
    return requestJson<{ rooms: HotelRoom[] }>(`/api/rooms${qs ? `?${qs}` : ''}`);
  },

  getCabs: () => requestJson<{ cabs: CabVehicle[] }>('/api/cabs'),

  estimateCabFare: (payload: {
    vehicleId: string;
    tripType: CabTripType;
    distanceKm: number;
    nightPickup: boolean;
  }) =>
    requestJson<{ quote: CabFareQuote }>('/api/cabs/estimate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createBooking: (payload: Record<string, unknown>) =>
    requestJson<{ booking: BookingRecord }>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createPaymentOrder: (bookingId: string) =>
    requestJson<{
      order: {
        keyId: string;
        orderId: string;
        amount: number;
        currency: 'INR';
        referenceCode: string;
        mode: 'sandbox' | 'gateway';
        sandboxPaymentId: string;
        sandboxSignature: string;
      };
    }>('/api/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({ bookingId }),
    }),

  verifyPayment: (payload: {
    bookingId: string;
    orderId: string;
    paymentId: string;
    signature: string;
    method: 'upi' | 'card' | 'netbanking';
  }) =>
    requestJson<{ verified: boolean; booking: BookingRecord }>('/api/payments/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  lookupBookings: (payload: { referenceCode?: string; phone?: string }) =>
    requestJson<{ bookings: BookingRecord[] }>('/api/bookings/lookup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  requestCancellation: (bookingId: string, phone: string) =>
    requestJson<{ booking: BookingRecord }>(`/api/bookings/${bookingId}/cancel-request`, {
      method: 'POST',
      body: JSON.stringify({ phone }),
    }),

  getReceipt: (bookingId: string) =>
    requestJson<{
      receipt: {
        booking: BookingRecord;
        issuer: {
          nameEn: string;
          nameTe: string;
          addressEn: string;
          addressTe: string;
          helplinePhone: string;
          supportEmail: string;
          gstin: string;
        };
        qrPayload: string;
      };
    }>(`/api/receipts/${encodeURIComponent(bookingId)}`),

  // Admin Auth (token kept strictly in React memory)
  adminAuthStatus: (token: string | null) =>
    requestJson<{
      setupRequired: boolean;
      envPasscodeActive: boolean;
      authenticated: boolean;
      admin: { email: string; name: string } | null;
    }>('/api/admin/auth/status', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }),

  adminSetup: (payload: { name: string; email: string; password: string }) =>
    requestJson<{ token: string; admin: { email: string; name: string } }>('/api/admin/auth/setup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  adminLogin: (payload: { email?: string; password: string }) =>
    requestJson<{ token: string; admin: { email: string; name: string } }>('/api/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Protected Admin CRUD
  adminOverview: (token: string) =>
    requestJson<{ stats: AdminOverviewStats }>('/api/admin/overview', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  adminRooms: (token: string) =>
    requestJson<{ rooms: HotelRoom[] }>('/api/admin/rooms', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  adminCreateRoom: (token: string, payload: Partial<HotelRoom>) =>
    requestJson<{ room: HotelRoom }>('/api/admin/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  adminUpdateRoom: (token: string, id: string, payload: Partial<HotelRoom>) =>
    requestJson<{ room: HotelRoom }>(`/api/admin/rooms/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  adminCabs: (token: string) =>
    requestJson<{ cabs: CabVehicle[] }>('/api/admin/cabs', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  adminUpdateCabPricing: (token: string, id: string, payload: Partial<CabVehicle>) =>
    requestJson<{ cab: CabVehicle }>(`/api/admin/cabs/${id}/pricing`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  adminBookings: (token: string) =>
    requestJson<{ bookings: BookingRecord[] }>('/api/admin/bookings', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  adminUpdateBooking: (token: string, id: string, payload: Record<string, unknown>) =>
    requestJson<{ booking: BookingRecord }>(`/api/admin/bookings/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  adminTtdSync: (token: string) =>
    requestJson<{ settings: PortalSettings; counters: SSDCounterLog[] }>('/api/admin/ttd-sync', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  adminRefreshTtd: (token: string) =>
    requestJson<{ settings: PortalSettings; counters: SSDCounterLog[] }>('/api/admin/ttd-sync/refresh', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }),

  adminUpdateSsd: (token: string, id: string, payload: Partial<SSDCounterLog>) =>
    requestJson<{ counter: SSDCounterLog }>(`/api/admin/ttd-sync/ssd/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  adminUpdateSettings: (token: string, payload: Partial<PortalSettings>) =>
    requestJson<{ settings: PortalSettings }>('/api/admin/ttd-sync/settings', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),
};
