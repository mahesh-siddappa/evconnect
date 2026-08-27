import {
  ChargingStation,
  RecommendedStop,
  OwnerSlot,
  OwnerUpcomingBooking,
  OwnerStation,
  RevenuePaymentLog,
  ActiveBooking
} from '../types';

export const INITIAL_STATIONS: ChargingStation[] = [
  {
    id: 'connaught-place',
    name: 'Connaught Place EV Hub',
    address: 'Outer Circle, Connaught Place, New Delhi',
    distance: '1.2 km away',
    status: 'available',
    openPorts: 3,
    totalPorts: 4,
    chargerType: 'DC Fast Charging',
    powerKw: 60,
    ratePerKwh: 18.50,
    rating: 4.9,
    reviewCount: 142,
    imageUrl: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80',
    coordinates: { x: 38, y: 38, lat: 28.6315, lng: 77.2167 },
    connectors: ['CCS2', 'Type 2', 'Bharat DC001']
  },
  {
    id: 'cyber-hub',
    name: 'Cyber Hub Fast Charger',
    address: 'DLF Cyber City, Sector 24, Gurugram, NCR',
    distance: '3.4 km away',
    status: 'busy',
    openPorts: 0,
    totalPorts: 6,
    chargerType: 'Ultra Fast DC',
    powerKw: 150,
    ratePerKwh: 22.00,
    estimatedWaitMinutes: 15,
    rating: 4.8,
    reviewCount: 318,
    imageUrl: 'https://images.unsplash.com/photo-1558441719-8b449c6ff8ff?auto=format&fit=crop&w=800&q=80',
    coordinates: { x: 62, y: 28, lat: 28.4952, lng: 77.0891 },
    connectors: ['CCS2', 'GB/T', 'Type 2']
  },
  {
    id: 'indiranagar-hub',
    name: 'Indiranagar Smart EV Hub',
    address: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru',
    distance: '2.1 km away',
    status: 'available',
    openPorts: 2,
    totalPorts: 3,
    chargerType: 'Level 2 AC',
    powerKw: 22,
    ratePerKwh: 14.50,
    rating: 4.7,
    reviewCount: 89,
    imageUrl: 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=800&q=80',
    coordinates: { x: 26, y: 68, lat: 12.9784, lng: 77.6408 },
    connectors: ['Type 2', 'Bharat AC001']
  },
  {
    id: 'bandra-kurla-plaza',
    name: 'Bandra Kurla EV Plaza',
    address: 'G Block, BKC, Bandra East, Mumbai, Maharashtra',
    distance: '0.9 km away',
    status: 'available',
    openPorts: 4,
    totalPorts: 5,
    chargerType: 'DC Fast Charging',
    powerKw: 150,
    ratePerKwh: 21.00,
    rating: 4.9,
    reviewCount: 206,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAItdibbmm1APypjH4LlERKvTkS-qxlVMOD-iJbil9oRx965sher0fAPfb4l-E8PAOlZzotHEXVUXZlXNXA5ADD0B_002pec2MQkNDnuVkF-FZaiLGtOc9Om4HcYcUlU3r6pbqVO0Z2oEqyudOvg3ZlO4zlxY0ZdKH021z-O_HgTGNMEAj99T_vqW-97M9i36NvpBURlZ_Xi3yHq26f0n9ckGfn7oDUllUycTIsON5K1gq05wRDK39x',
    coordinates: { x: 50, y: 52, lat: 19.0657, lng: 72.8687 },
    connectors: ['CCS2', 'NACS', 'Type 2']
  }
];

export const RECOMMENDED_STOPS: RecommendedStop[] = [
  {
    id: 'neemrana-hub',
    name: 'Neemrana Express Supercharger',
    distanceFromStart: '122 km from start (NH-48)',
    chargeTime: 'Charge 30 mins',
    arrival: '10:15 AM',
    availabilityProbability: 92,
    power: '180kW DC Fast',
    amenities: ['Highway Diner', 'Clean Restrooms', 'Cafe Coffee Day', 'Free Wi-Fi'],
    lat: 27.9944,
    lng: 76.3888
  },
  {
    id: 'behror-plaza',
    name: 'Behror Midway EV Hub',
    distanceFromStart: '148 km from start (NH-48)',
    chargeTime: 'Charge 20 mins',
    arrival: '12:45 PM',
    availabilityProbability: 88,
    power: '150kW DC Fast',
    amenities: ['Food Court', 'Restrooms', 'Convenience Store'],
    lat: 27.8867,
    lng: 76.2818
  }
];

export const INITIAL_OWNER_SLOTS: OwnerSlot[] = [
  {
    id: 1,
    slotNumber: 1,
    status: 'charging',
    percentage: 65,
    estimatedTimeLeft: 'Est. 15m',
    vehicleModel: 'Tata Nexon EV Max'
  },
  {
    id: 2,
    slotNumber: 2,
    status: 'available',
    percentage: 0,
    estimatedTimeLeft: 'Ready for use',
    vehicleModel: undefined
  },
  {
    id: 3,
    slotNumber: 3,
    status: 'charging',
    percentage: 88,
    estimatedTimeLeft: 'Est. 4m',
    vehicleModel: 'Mahindra XUV400'
  }
];

export const INITIAL_OWNER_BOOKINGS: OwnerUpcomingBooking[] = [
  {
    id: 'book-001',
    stationId: 'st-cp',
    stationName: 'Connaught Place EV Hub',
    driverName: 'Rahul Sharma',
    driverAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuASxdTDeFKMN-BUGAfqprcBJeBeNy5y3yuwrRAraM2DyREp-iWPQvDa_XLTilDvzKqcX_cx1dHLgfk7FVXxJ-ayae_u38WtpMbM_QYgN095FgS2xTpZG7le_-XhtlFsYRg8NPQsX3otYKs9Ulp4y9ltaD9eB4LGRUTR5pbDkSDg9Iwq_sjOazyBrrrySm3LL91fpI18HhOeXBggFuEeWy1uVM5gOapkmFZUbtcEO6A3oLcwFKnjITbA',
    driverPhone: '+91 98765 43210',
    vehicleModel: 'Tata Nexon EV Max',
    selectedSlot: 'Slot 1 (CCS2 DC Fast 60kW)',
    slotNumber: 1,
    timeSlot: '14:30 - 15:30 (Today)',
    bookedDate: 'Today, 25 Aug',
    energyEstKwh: 35,
    totalAmount: 647.50,
    status: 'arriving-soon'
  },
  {
    id: 'book-002',
    stationId: 'st-ch',
    stationName: 'Cyber Hub Fast Charger',
    driverName: 'Pooja Iyer',
    driverAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDyfM7oNV13YiDso2LO8UMmLSgoLAQJbL72HKOfiAFefd6vgnYd0yaIbaCpHGgfh_T8dCZ8NXEDZdq_GwpPgJm58QKklaBMLZzOjw7rBag-WGd1BsvmF_vvPDsJFbjbAETvLlznVrWW-ti32oxYJLnq3-vwzNrFdP-g3klhv5E__jvMW6FgB5h7lBz4hZd-LSJn0BpDLjxL1NXELWxVa9b2WWb4rxwaUAlPynw-0hkMYlA78QYV1iyR',
    driverPhone: '+91 98111 22334',
    vehicleModel: 'MG ZS EV Excite',
    selectedSlot: 'Slot 3 (CCS2 Ultra-Fast 150kW)',
    slotNumber: 3,
    timeSlot: '16:00 - 17:15 (Today)',
    bookedDate: 'Today, 25 Aug',
    energyEstKwh: 42,
    totalAmount: 777.00,
    status: 'confirmed'
  },
  {
    id: 'book-003',
    stationId: 'st-cp',
    stationName: 'Connaught Place EV Hub',
    driverName: 'Amitav Sen',
    driverAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBVh-YjY-WbUeE8x-a4Tsq7KZZa7YdI1vK12aP8',
    driverPhone: '+91 97222 99881',
    vehicleModel: 'Hyundai Ioniq 5',
    selectedSlot: 'Slot 2 (Type 2 AC 22kW)',
    slotNumber: 2,
    timeSlot: '18:00 - 19:30 (Today)',
    bookedDate: 'Today, 25 Aug',
    energyEstKwh: 28,
    totalAmount: 518.00,
    status: 'confirmed'
  },
  {
    id: 'book-004',
    stationId: 'st-ch',
    stationName: 'Cyber Hub Fast Charger',
    driverName: 'Neha Reddy',
    driverAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC1_YjY-WbUeE8x-a4Tsq7KZZa7YdI1vK12aP8',
    driverPhone: '+91 99444 55667',
    vehicleModel: 'Mahindra XUV400 EL',
    selectedSlot: 'Slot 1 (CCS2 DC Fast 60kW)',
    slotNumber: 1,
    timeSlot: '20:00 - 21:00 (Today)',
    bookedDate: 'Today, 25 Aug',
    energyEstKwh: 32,
    totalAmount: 592.00,
    status: 'confirmed'
  }
];

export const INITIAL_OWNER_STATIONS: OwnerStation[] = [
  {
    id: 'st-cp',
    name: 'Connaught Place EV Hub',
    address: 'Outer Circle, Block B, Connaught Place, New Delhi',
    city: 'New Delhi',
    status: 'online',
    totalPorts: 4,
    availablePorts: 2,
    activePorts: 2,
    powerKw: 60,
    ratePerKwh: 18.50,
    connectors: ['CCS2', 'Type 2', 'Bharat DC001'],
    todayRevenue: 8420.00,
    totalKwhToday: 455
  },
  {
    id: 'st-ch',
    name: 'Cyber Hub Fast Charger',
    address: 'DLF Cyber City, Sector 24, Gurugram, Haryana',
    city: 'Gurugram',
    status: 'online',
    totalPorts: 6,
    availablePorts: 1,
    activePorts: 5,
    powerKw: 150,
    ratePerKwh: 22.00,
    connectors: ['CCS2', 'GB/T', 'Type 2'],
    todayRevenue: 14250.00,
    totalKwhToday: 648
  },
  {
    id: 'st-nx',
    name: 'Noida Expressway HyperCharge',
    address: 'Sector 132, Expressway Corridor, Noida, UP',
    city: 'Noida',
    status: 'maintenance',
    totalPorts: 4,
    availablePorts: 0,
    activePorts: 0,
    powerKw: 180,
    ratePerKwh: 21.00,
    connectors: ['CCS2', 'Type 2'],
    todayRevenue: 0.00,
    totalKwhToday: 0
  }
];

export const INITIAL_PAYMENT_LOGS: RevenuePaymentLog[] = [
  {
    id: 'pay-001',
    transactionId: 'TXN-984210-IN',
    stationId: 'st-cp',
    driverName: 'Vikrant Roy',
    driverAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuASxdTDeFKMN-BUGAfqprcBJeBeNy5y3yuwrRAraM2DyREp-iWPQvDa_XLTilDvzKqcX_cx1dHLgfk7FVXxJ-ayae_u38WtpMbM_QYgN095FgS2xTpZG7le_-XhtlFsYRg8NPQsX3otYKs9Ulp4y9ltaD9eB4LGRUTR5pbDkSDg9Iwq_sjOazyBrrrySm3LL91fpI18HhOeXBggFuEeWy1uVM5gOapkmFZUbtcEO6A3oLcwFKnjITbA',
    vehicleModel: 'Tata Nexon EV Max',
    stationName: 'Connaught Place EV Hub',
    slotNumber: 1,
    energyKwh: 34.2,
    amount: 632.70,
    paymentMethod: 'UPI / QR',
    timestamp: 'Today, 13:45 IST',
    status: 'settled'
  },
  {
    id: 'pay-002',
    transactionId: 'TXN-984209-IN',
    stationId: 'st-ch',
    driverName: 'Simran Kaur',
    driverAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDyfM7oNV13YiDso2LO8UMmLSgoLAQJbL72HKOfiAFefd6vgnYd0yaIbaCpHGgfh_T8dCZ8NXEDZdq_GwpPgJm58QKklaBMLZzOjw7rBag-WGd1BsvmF_vvPDsJFbjbAETvLlznVrWW-ti32oxYJLnq3-vwzNrFdP-g3klhv5E__jvMW6FgB5h7lBz4hZd-LSJn0BpDLjxL1NXELWxVa9b2WWb4rxwaUAlPynw-0hkMYlA78QYV1iyR',
    vehicleModel: 'MG ZS EV',
    stationName: 'Cyber Hub Fast Charger',
    slotNumber: 3,
    energyKwh: 48.0,
    amount: 1056.00,
    paymentMethod: 'Credit Card',
    timestamp: 'Today, 12:30 IST',
    status: 'settled'
  },
  {
    id: 'pay-003',
    transactionId: 'TXN-984208-IN',
    stationId: 'st-cp',
    driverName: 'Karan Mehra',
    driverAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB7gIrOBUGtjCEq4Kw_mllBf9wMh0F_qPGl-F9PCdOSBYtVCHTG6mU-dvWDquKBlxs-fE2sS_wR2dh8XjJ6JI9RtyA5F3aqOygFBd1aEjMRsnFkWgNy91WRHyd2f0OQOCSLzaMgLQkh_ZhlrY9uBCzQLDSX8idZImwS1eyM7iCjbRTLnKpBD2oVuwyASWj8va2IEKFJXtOXg-ik-Ro3rgqsGICWhsgJvk8FyZAng0LpTGw1WOvKvLf8',
    vehicleModel: 'BYD Atto 3',
    stationName: 'Connaught Place EV Hub',
    slotNumber: 2,
    energyKwh: 26.5,
    amount: 490.25,
    paymentMethod: 'Fastag RFID',
    timestamp: 'Today, 11:15 IST',
    status: 'settled'
  },
  {
    id: 'pay-004',
    transactionId: 'TXN-984207-IN',
    stationId: 'st-ch',
    driverName: 'Ananya Deshmukh',
    driverAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDyfM7oNV13YiDso2LO8UMmLSgoLAQJbL72HKOfiAFefd6vgnYd0yaIbaCpHGgfh_T8dCZ8NXEDZdq_GwpPgJm58QKklaBMLZzOjw7rBag-WGd1BsvmF_vvPDsJFbjbAETvLlznVrWW-ti32oxYJLnq3-vwzNrFdP-g3klhv5E__jvMW6FgB5h7lBz4hZd-LSJn0BpDLjxL1NXELWxVa9b2WWb4rxwaUAlPynw-0hkMYlA78QYV1iyR',
    vehicleModel: 'Tata Tiago EV',
    stationName: 'Cyber Hub Fast Charger',
    slotNumber: 5,
    energyKwh: 19.4,
    amount: 426.80,
    paymentMethod: 'UPI / QR',
    timestamp: 'Today, 10:05 IST',
    status: 'settled'
  }
];

export const DEFAULT_ACTIVE_BOOKING: ActiveBooking = {
  id: 'book-001',
  stationName: 'Connaught Place EV Hub',
  stationAddress: 'Outer Circle, Connaught Place, New Delhi',
  date: 'Today, 2:30 PM',
  timeSlot: '14:30 - 15:30',
  chargerType: 'DC Fast Charging',
  ratePerKwh: 18.50,
  estimatedCost: 740.00,
  startsIn: '01:44:58',
  status: 'confirmed',
  connector: 'CCS2',
  power: '60kW'
};
