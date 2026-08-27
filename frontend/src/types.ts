export type NavigationTab = 'dashboard' | 'map' | 'bookings' | 'trip-planner' | 'admin' | 'auth';

export type UserRole = 'driver' | 'owner';

export type LanguageCode = 'en' | 'hi' | 'ta' | 'te' | 'kn' | 'mr' | 'bn' | 'gu' | 'ml' | 'pa' | 'or';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
  flag: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  vehicleModel?: string;
  companyName?: string;
  gstin?: string;
  avatarUrl?: string;
  isLoggedIn: boolean;
}

export interface ChargingStation {
  id: string;
  name: string;
  address: string;
  distance: string;
  status: 'available' | 'busy' | 'offline';
  openPorts: number;
  totalPorts: number;
  chargerType: string;
  powerKw: number;
  ratePerKwh: number;
  estimatedWaitMinutes?: number;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  coordinates: { x: number; y: number; lat: number; lng: number };
  connectors: string[];
}

export interface RecommendedStop {
  id: string;
  name: string;
  distanceFromStart: string;
  chargeTime: string;
  arrival: string;
  availabilityProbability: number;
  power: string;
  amenities: string[];
  lat: number;
  lng: number;
}

export interface BookingSlot {
  time: string;
  available: boolean;
  period: 'morning' | 'afternoon' | 'evening';
}

export interface ActiveBooking {
  id: string;
  stationName: string;
  stationAddress: string;
  date: string;
  timeSlot: string;
  chargerType: string;
  ratePerKwh: number;
  estimatedCost: number;
  startsIn: string;
  status: 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
  connector: string;
  power: string;
}

export interface OwnerSlot {
  id: number;
  slotNumber: number;
  status: 'charging' | 'available' | 'maintenance';
  percentage?: number;
  estimatedTimeLeft?: string;
  vehicleModel?: string;
}

export interface OwnerUpcomingBooking {
  id: string;
  stationId?: string;
  stationName?: string;
  driverName: string;
  driverAvatar: string;
  driverPhone?: string;
  vehicleModel: string;
  selectedSlot: string;
  slotNumber: number;
  timeSlot: string;
  bookedDate: string;
  energyEstKwh: number;
  totalAmount: number;
  status: 'confirmed' | 'arriving-soon' | 'in-progress' | 'completed';
}

export interface OwnerStation {
  id: string;
  name: string;
  address: string;
  city: string;
  status: 'online' | 'offline' | 'maintenance';
  totalPorts: number;
  availablePorts: number;
  activePorts: number;
  powerKw: number;
  ratePerKwh: number;
  connectors: string[];
  todayRevenue: number;
  totalKwhToday: number;
}

export interface RevenuePaymentLog {
  id: string;
  transactionId: string;
  stationId?: string;
  driverName: string;
  driverAvatar: string;
  vehicleModel: string;
  stationName: string;
  slotNumber: number;
  energyKwh: number;
  amount: number;
  paymentMethod: 'UPI / QR' | 'Credit Card' | 'Fastag RFID' | 'Net Banking';
  timestamp: string;
  status: 'settled' | 'processing' | 'refunded';
}

export interface VehicleDiagnostic {
  batteryHealth: number;
  temperature: string;
  tirePressure: string;
  lastCharged: string;
  efficiency: string;
  co2SavedKg: number;
}
