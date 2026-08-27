import { ChargingStation, ActiveBooking, AuthUser, RecommendedStop, RevenuePaymentLog, OwnerStation } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

// Helper for local storage token management
export const TOKEN_KEY = 'evconnect_jwt_token';
export const USER_KEY = 'evconnect_user';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  const data = localStorage.getItem(USER_KEY);
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

export function setStoredAuth(token: string, user: AuthUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`API Error ${res.status}: ${errorText || res.statusText}`);
  }

  // Handle empty or text responses
  const contentType = res.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return res.json();
  }
  return (await res.text()) as unknown as T;
}

// Station Data Transformation
export function transformBackendStation(raw: any): ChargingStation {
  const connectors = typeof raw.connectors === 'string'
    ? raw.connectors.split(',').map((s: string) => s.trim()).filter(Boolean)
    : (Array.isArray(raw.connectors) ? raw.connectors : ['CCS2', 'Type 2']);

  const lat = raw.latitude || 28.6139;
  const lng = raw.longitude || 77.2090;
  // Normalized 0-100 visual map coordinates
  const x = Math.min(95, Math.max(5, Number(((lng - 68) / (93 - 68) * 100).toFixed(1))));
  const y = Math.min(95, Math.max(5, Number((100 - ((lat - 8) / (35 - 8) * 100)).toFixed(1))));

  return {
    id: raw.id || `st-${Math.random().toString(36).substr(2, 6)}`,
    name: raw.name || 'EV Charging Station',
    address: raw.address || raw.city || 'India',
    distance: raw.distance || '2.5 km away',
    status: raw.status === 'available' || raw.status === 'busy' || raw.status === 'offline' 
      ? raw.status 
      : (raw.availablePorts > 0 ? 'available' : 'busy'),
    openPorts: raw.availablePorts !== undefined ? raw.availablePorts : 2,
    totalPorts: raw.totalPorts || 4,
    chargerType: raw.chargerType || 'DC Fast Charging',
    powerKw: raw.powerKw || 60,
    ratePerKwh: raw.ratePerKwh !== undefined ? Number(raw.ratePerKwh) : 18.50,
    estimatedWaitMinutes: raw.estimatedWaitMinutes || (raw.availablePorts === 0 ? 15 : undefined),
    rating: raw.rating || 4.8,
    reviewCount: raw.reviewCount || 112,
    imageUrl: raw.imageUrl || 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80',
    coordinates: { x, y, lat, lng },
    connectors: connectors.length > 0 ? connectors : ['CCS2', 'Type 2']
  };
}

// Booking Data Transformation
export function transformBackendBooking(raw: any, stationName?: string, stationAddress?: string): ActiveBooking {
  const statusMap: Record<string, ActiveBooking['status']> = {
    'CONFIRMED': 'confirmed',
    'IN_PROGRESS': 'in-progress',
    'COMPLETED': 'completed',
    'CANCELLED': 'cancelled',
    'confirmed': 'confirmed',
    'in-progress': 'in-progress',
    'completed': 'completed',
    'cancelled': 'cancelled'
  };

  return {
    id: raw.id || 'book-001',
    stationName: stationName || raw.stationName || 'Connaught Place EV Hub',
    stationAddress: stationAddress || raw.stationAddress || 'Outer Circle, Connaught Place, New Delhi',
    date: raw.bookingDate ? `Date: ${raw.bookingDate}` : 'Today',
    timeSlot: raw.timeSlot || '14:30 - 15:30',
    chargerType: raw.chargerType || 'DC Fast Charging',
    ratePerKwh: raw.ratePerKwh ? Number(raw.ratePerKwh) : 18.50,
    estimatedCost: raw.estimatedCost ? Number(raw.estimatedCost) : 647.50,
    startsIn: '00:45:00',
    status: statusMap[raw.status] || 'confirmed',
    connector: raw.connector || 'CCS2',
    power: raw.powerKw ? `${raw.powerKw}kW` : '60kW'
  };
}

// --- API Service Methods ---

export const api = {
  // Auth API
  auth: {
    async register(data: {
      name: string;
      email: string;
      password?: string;
      phone?: string;
      role: 'driver' | 'owner';
      vehicleModel?: string;
      companyName?: string;
      gstin?: string;
    }): Promise<{ token: string; user: AuthUser }> {
      const resp = await request<any>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          password: data.password || 'password123',
          phone: data.phone,
          role: data.role === 'driver' ? 'DRIVER' : 'OWNER',
          vehicleModel: data.vehicleModel,
          companyName: data.companyName,
          gstin: data.gstin
        })
      });

      const user: AuthUser = {
        id: resp.userId || `USR-${Math.floor(100000 + Math.random() * 900000)}`,
        name: resp.name || data.name,
        email: resp.email || data.email,
        phone: data.phone || '+91 98765 43210',
        role: (resp.role?.toLowerCase() === 'owner' ? 'owner' : 'driver') as AuthUser['role'],
        vehicleModel: resp.vehicleModel || data.vehicleModel,
        companyName: resp.companyName || data.companyName,
        gstin: data.gstin,
        avatarUrl: data.role === 'driver' 
          ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuASxdTDeFKMN-BUGAfqprcBJeBeNy5y3yuwrRAraM2DyREp-iWPQvDa_XLTilDvzKqcX_cx1dHLgfk7FVXxJ-ayae_u38WtpMbM_QYgN095FgS2xTpZG7le_-XhtlFsYRg8NPQsX3otYKs9Ulp4y9ltaD9eB4LGRUTR5pbDkSDg9Iwq_sjOazyBrrrySm3LL91fpI18HhOeXBggFuEeWy1uVM5gOapkmFZUbtcEO6A3oLcwFKnjITbA'
          : 'https://lh3.googleusercontent.com/aida-public/AB6AXuB7gIrOBUGtjCEq4Kw_mllBf9wMh0F_qPGl-F9PCdOSBYtVCHTG6mU-dvWDquKBlxs-fE2sS_wR2dh8XjJ6JI9RtyA5F3aqOygFBd1aEjMRsnFkWgNy91WRHyd2f0OQOCSLzaMgLQkh_ZhlrY9uBCzQLDSX8idZImwS1eyM7iCjbRTLnKpBD2oVuwyASWj8va2IEKFJXtOXg-ik-Ro3rgqsGICWhsgJvk8FyZAng0LpTGw1WOvKvLf8',
        isLoggedIn: true
      };

      setStoredAuth(resp.token || 'jwt-demo-token', user);
      return { token: resp.token || 'jwt-demo-token', user };
    },

    async login(email: string, password?: string): Promise<{ token: string; user: AuthUser }> {
      const resp = await request<any>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password: password || 'password123' })
      });

      const roleStr = (resp.role || '').toLowerCase();
      const role = roleStr === 'owner' ? 'owner' : 'driver';

      const user: AuthUser = {
        id: resp.userId || `USR-${Math.floor(100000 + Math.random() * 900000)}`,
        name: resp.name || (role === 'driver' ? 'Rahul Sharma' : 'EV Station Admin'),
        email: resp.email || email,
        phone: role === 'driver' ? '+91 98765 43210' : '+91 98110 54321',
        role: role,
        vehicleModel: resp.vehicleModel || (role === 'driver' ? 'Tata Nexon EV Max' : undefined),
        companyName: resp.companyName || (role === 'owner' ? 'EVConnect Operator' : undefined),
        avatarUrl: role === 'driver'
          ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuASxdTDeFKMN-BUGAfqprcBJeBeNy5y3yuwrRAraM2DyREp-iWPQvDa_XLTilDvzKqcX_cx1dHLgfk7FVXxJ-ayae_u38WtpMbM_QYgN095FgS2xTpZG7le_-XhtlFsYRg8NPQsX3otYKs9Ulp4y9ltaD9eB4LGRUTR5pbDkSDg9Iwq_sjOazyBrrrySm3LL91fpI18HhOeXBggFuEeWy1uVM5gOapkmFZUbtcEO6A3oLcwFKnjITbA'
          : 'https://lh3.googleusercontent.com/aida-public/AB6AXuB7gIrOBUGtjCEq4Kw_mllBf9wMh0F_qPGl-F9PCdOSBYtVCHTG6mU-dvWDquKBlxs-fE2sS_wR2dh8XjJ6JI9RtyA5F3aqOygFBd1aEjMRsnFkWgNy91WRHyd2f0OQOCSLzaMgLQkh_ZhlrY9uBCzQLDSX8idZImwS1eyM7iCjbRTLnKpBD2oVuwyASWj8va2IEKFJXtOXg-ik-Ro3rgqsGICWhsgJvk8FyZAng0LpTGw1WOvKvLf8',
        isLoggedIn: true
      };

      setStoredAuth(resp.token || 'jwt-demo-token', user);
      return { token: resp.token || 'jwt-demo-token', user };
    }
  },

  // Charging Stations API
  stations: {
    async getAll(query?: string): Promise<ChargingStation[]> {
      const endpoint = query ? `/stations?q=${encodeURIComponent(query)}` : '/stations';
      const rawStations = await request<any[]>(endpoint);
      return rawStations.map(transformBackendStation);
    },

    async getById(id: string): Promise<ChargingStation> {
      const raw = await request<any>(`/stations/${id}`);
      return transformBackendStation(raw);
    },

    async create(station: Partial<ChargingStation>): Promise<ChargingStation> {
      const payload = {
        id: station.id || `st-${Date.now()}`,
        name: station.name,
        address: station.address,
        city: 'New Delhi',
        latitude: station.coordinates?.lat || 28.6315,
        longitude: station.coordinates?.lng || 77.2167,
        status: station.status || 'available',
        totalPorts: station.totalPorts || 4,
        availablePorts: station.openPorts !== undefined ? station.openPorts : (station.totalPorts || 4),
        chargerType: station.chargerType || 'DC Fast Charging',
        powerKw: station.powerKw || 60,
        ratePerKwh: station.ratePerKwh || 18.50,
        rating: station.rating || 5.0,
        reviewCount: station.reviewCount || 1,
        imageUrl: station.imageUrl || 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80',
        connectors: Array.isArray(station.connectors) ? station.connectors.join(',') : 'CCS2,Type 2'
      };

      const raw = await request<any>('/stations', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      return transformBackendStation(raw);
    },

    async updateAvailability(id: string, availablePorts: number, status: string): Promise<ChargingStation> {
      const raw = await request<any>(`/stations/${id}/availability?availablePorts=${availablePorts}&status=${encodeURIComponent(status)}`, {
        method: 'PATCH'
      });
      return transformBackendStation(raw);
    }
  },

  // Bookings & Payments API
  bookings: {
    async create(data: {
      driverId: string;
      stationId: string;
      bookingDate?: string;
      timeSlot: string;
      connector: string;
      chargerType: string;
      powerKw: number;
      energyEstKwh: number;
      estimatedCost: number;
    }): Promise<ActiveBooking> {
      const todayIso = new Date().toISOString().split('T')[0];
      const payload = {
        driverId: data.driverId,
        stationId: data.stationId,
        bookingDate: data.bookingDate || todayIso,
        timeSlot: data.timeSlot,
        connector: data.connector,
        chargerType: data.chargerType,
        powerKw: data.powerKw,
        energyEstKwh: data.energyEstKwh,
        estimatedCost: data.estimatedCost
      };

      const rawBooking = await request<any>('/bookings', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      return transformBackendBooking(rawBooking);
    },

    async pay(bookingId: string, method: string = 'UPI / QR', upiId: string = 'user@okicici'): Promise<any> {
      return request<any>(`/bookings/${bookingId}/pay`, {
        method: 'POST',
        body: JSON.stringify({ method, upiId })
      });
    },

    async cancel(bookingId: string): Promise<ActiveBooking> {
      const raw = await request<any>(`/bookings/${bookingId}/cancel`, {
        method: 'POST'
      });
      return transformBackendBooking(raw);
    },

    async getDriverBookings(driverId: string): Promise<ActiveBooking[]> {
      const rawList = await request<any[]>(`/bookings/driver/${driverId}`);
      return rawList.map((b) => transformBackendBooking(b));
    }
  },

  // Trip Planner API
  tripPlanner: {
    async planTrip(origin: string, destination: string): Promise<{
      origin: string;
      destination: string;
      estimatedTotalTime: string;
      estimatedCost: string;
      stops: RecommendedStop[];
      note: string;
    }> {
      const raw = await request<any>('/trip-planner/plan', {
        method: 'POST',
        body: JSON.stringify({ origin, destination })
      });

      const stops: RecommendedStop[] = (raw.stops || []).map((s: any, idx: number) => ({
        id: `stop-${idx + 1}`,
        name: s.name || `Highway EV Stop ${idx + 1}`,
        distanceFromStart: `${(idx + 1) * 120} km from start`,
        chargeTime: s.chargeTime || 'Charge 30 mins',
        arrival: `${10 + idx * 2}:30 AM`,
        availabilityProbability: s.availabilityProbability || 90,
        power: s.power || '180kW DC Fast',
        amenities: ['Highway Diner', 'Clean Restrooms', 'Cafe Coffee Day', 'Free Wi-Fi'],
        lat: 27.9944 + idx * 0.1,
        lng: 76.3888 + idx * 0.1
      }));

      return {
        origin: raw.origin || origin,
        destination: raw.destination || destination,
        estimatedTotalTime: raw.estimatedTotalTime || '5h 40m',
        estimatedCost: raw.estimatedCost || '₹1,180',
        stops,
        note: raw.note || 'Prototype estimates'
      };
    }
  },

  // Operator & Admin Analytics API
  analytics: {
    async getOperatorStats(): Promise<{
      stations: number;
      stationsWithAvailability: number;
      bookings: number;
      revenue: number;
    }> {
      return request<any>('/analytics/operator');
    },

    async getGovernmentStats(): Promise<{
      stationCount: number;
      totalPorts: number;
      availablePorts: number;
      utilizationPercent: number;
    }> {
      return request<any>('/analytics/government');
    },

    async getPaymentLogs(): Promise<RevenuePaymentLog[]> {
      const rawLogs = await request<any[]>('/analytics/payments');
      return rawLogs.map((p: any) => ({
        id: p.id || `pay-${Math.random().toString(36).substr(2, 6)}`,
        transactionId: p.transactionId || `TXN-${Date.now()}`,
        driverName: 'EV Driver',
        driverAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuASxdTDeFKMN-BUGAfqprcBJeBeNy5y3yuwrRAraM2DyREp-iWPQvDa_XLTilDvzKqcX_cx1dHLgfk7FVXxJ-ayae_u38WtpMbM_QYgN095FgS2xTpZG7le_-XhtlFsYRg8NPQsX3otYKs9Ulp4y9ltaD9eB4LGRUTR5pbDkSDg9Iwq_sjOazyBrrrySm3LL91fpI18HhOeXBggFuEeWy1uVM5gOapkmFZUbtcEO6A3oLcwFKnjITbA',
        vehicleModel: 'Tata Nexon EV Max',
        stationName: 'EV Charging Hub',
        slotNumber: 1,
        energyKwh: 32.5,
        amount: Number(p.amount || 600),
        paymentMethod: (p.method === 'UPI' ? 'UPI / QR' : p.method) as RevenuePaymentLog['paymentMethod'] || 'UPI / QR',
        timestamp: p.paidAt ? new Date(p.paidAt).toLocaleString() : 'Recently',
        status: (p.status?.toLowerCase() === 'paid' ? 'settled' : 'settled') as RevenuePaymentLog['status']
      }));
    },

    async getRecommendation(): Promise<{
      title: string;
      evidence: string;
      action: string;
      status: string;
    }> {
      return request<any>('/analytics/recommendation');
    }
  }
};
