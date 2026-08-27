import React, { useState, useEffect } from 'react';
import { OwnerSlot, OwnerUpcomingBooking, OwnerStation, RevenuePaymentLog, AuthUser } from '../types';
import {
  INITIAL_OWNER_SLOTS,
  INITIAL_OWNER_BOOKINGS,
  INITIAL_OWNER_STATIONS,
  INITIAL_PAYMENT_LOGS
} from '../data/mockData';
import { api } from '../services/api';

interface AdminPageProps {
  onBackToDriver: () => void;
  currentUser?: AuthUser;
  onOpenAuth?: () => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({
  onBackToDriver,
  currentUser,
  onOpenAuth
}) => {
  // State-based routing for the 4 cohesive tabs
  const [currentOwnerTab, setCurrentOwnerTab] = useState<'overview' | 'stations' | 'revenue' | 'analytics'>('overview');
  
  // 1. GLOBAL ACTIVE STATION SELECTION STATE
  const [activeStationId, setActiveStationId] = useState<string>(INITIAL_OWNER_STATIONS[0].id);

  // Interactive Owner Data States
  const [ownerStations, setOwnerStations] = useState<OwnerStation[]>(INITIAL_OWNER_STATIONS);
  const [upcomingBookings, setUpcomingBookings] = useState<OwnerUpcomingBooking[]>(INITIAL_OWNER_BOOKINGS);
  const [paymentLogs, setPaymentLogs] = useState<RevenuePaymentLog[]>(INITIAL_PAYMENT_LOGS);
  const [operatorMetrics, setOperatorMetrics] = useState<{ stations: number; bookings: number; revenue: number } | null>(null);
  const [govMetrics, setGovMetrics] = useState<{ stationCount: number; totalPorts: number; utilizationPercent: number } | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function loadAnalytics() {
      try {
        const [opStats, govStats, payments] = await Promise.all([
          api.analytics.getOperatorStats(),
          api.analytics.getGovernmentStats(),
          api.analytics.getPaymentLogs()
        ]);
        if (isMounted) {
          if (opStats) setOperatorMetrics(opStats);
          if (govStats) setGovMetrics(govStats);
          if (payments && payments.length > 0) setPaymentLogs(payments);
        }
      } catch (err) {
        console.info('Backend analytics load notice:', err);
      }
    }
    loadAnalytics();
    return () => { isMounted = false; };
  }, []);

  // Per-station slots state map
  const [stationSlotsMap, setStationSlotsMap] = useState<Record<string, OwnerSlot[]>>({
    'st-cp': INITIAL_OWNER_SLOTS,
    'st-ch': [
      { id: 101, slotNumber: 1, status: 'charging', percentage: 72, estimatedTimeLeft: 'Est. 12m', vehicleModel: 'Tata Nexon EV' },
      { id: 102, slotNumber: 2, status: 'charging', percentage: 91, estimatedTimeLeft: 'Est. 3m', vehicleModel: 'Hyundai Ioniq 5' },
      { id: 103, slotNumber: 3, status: 'charging', percentage: 45, estimatedTimeLeft: 'Est. 22m', vehicleModel: 'MG ZS EV' },
      { id: 104, slotNumber: 4, status: 'charging', percentage: 38, estimatedTimeLeft: 'Est. 29m', vehicleModel: 'Kia EV6' },
      { id: 105, slotNumber: 5, status: 'charging', percentage: 84, estimatedTimeLeft: 'Est. 6m', vehicleModel: 'Mahindra XUV400' },
      { id: 106, slotNumber: 6, status: 'available', percentage: 0, estimatedTimeLeft: 'Ready for use' }
    ],
    'st-nx': [
      { id: 201, slotNumber: 1, status: 'available', percentage: 0, estimatedTimeLeft: 'Maintenance Mode' },
      { id: 202, slotNumber: 2, status: 'available', percentage: 0, estimatedTimeLeft: 'Maintenance Mode' },
      { id: 203, slotNumber: 3, status: 'available', percentage: 0, estimatedTimeLeft: 'Maintenance Mode' },
      { id: 204, slotNumber: 4, status: 'available', percentage: 0, estimatedTimeLeft: 'Maintenance Mode' }
    ]
  });
  
  // UI and Feedback States
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isAddStationModalOpen, setIsAddStationModalOpen] = useState(false);
  const [editingTariffId, setEditingTariffId] = useState<string | null>(null);
  const [tempTariff, setTempTariff] = useState<number>(18.5);
  const [selectedStationFilter, setSelectedStationFilter] = useState<string>('all');
  const [paymentSearch, setPaymentSearch] = useState<string>('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // New Station Form State
  const [newStationForm, setNewStationForm] = useState({
    name: '',
    address: '',
    city: 'New Delhi',
    powerKw: 60,
    ratePerKwh: 18.50,
    totalPorts: 4,
    connectors: ['CCS2', 'Type 2']
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Derive Active Station
  const activeStation = ownerStations.find(s => s.id === activeStationId) || ownerStations[0] || INITIAL_OWNER_STATIONS[0];

  // Active Station Slots
  const activeSlots: OwnerSlot[] = stationSlotsMap[activeStation.id] || Array.from({ length: activeStation.totalPorts }, (_, i) => ({
    id: i + 1,
    slotNumber: i + 1,
    status: (i < activeStation.activePorts ? 'charging' : 'available') as 'charging' | 'available',
    percentage: i < activeStation.activePorts ? 65 : 0,
    estimatedTimeLeft: i < activeStation.activePorts ? 'Est. 20m' : 'Ready for use',
    vehicleModel: i < activeStation.activePorts ? 'Connected EV' : undefined
  }));

  const occupiedCount = activeSlots.filter(s => s.status === 'charging').length;

  // Toggle Slot Status on Active Station
  const toggleSlotStatus = (slotId: number) => {
    setStationSlotsMap(prevMap => {
      const currentSlots = prevMap[activeStation.id] || activeSlots;
      const updated = currentSlots.map(slot => {
        if (slot.id === slotId) {
          const isNowAvailable = slot.status === 'charging';
          return {
            ...slot,
            status: isNowAvailable ? ('available' as const) : ('charging' as const),
            percentage: isNowAvailable ? 0 : 65,
            estimatedTimeLeft: isNowAvailable ? 'Ready for use' : 'Est. 25m',
            vehicleModel: isNowAvailable ? undefined : 'Tata Nexon EV Max'
          };
        }
        return slot;
      });
      return { ...prevMap, [activeStation.id]: updated };
    });
    showToast(`Slot status toggled on ${activeStation.name}.`);
  };

  // Toggle Station Online / Offline
  const toggleStationOnline = (stationId: string) => {
    setOwnerStations(prev => prev.map(st => {
      if (st.id === stationId) {
        const newStatus: 'online' | 'offline' = st.status === 'online' ? 'offline' : 'online';
        showToast(`${st.name} status updated to ${newStatus.toUpperCase()}`);
        return { ...st, status: newStatus };
      }
      return st;
    }));
  };

  // Save edited tariff rate
  const handleSaveTariff = (stationId: string) => {
    setOwnerStations(prev => prev.map(st => {
      if (st.id === stationId) {
        return { ...st, ratePerKwh: tempTariff };
      }
      return st;
    }));
    setEditingTariffId(null);
    showToast(`Tariff updated to ₹${tempTariff.toFixed(2)}/kWh`);
  };

  // Check-in Driver for an Upcoming Booking
  const handleCheckInBooking = (bookingId: string, driverName: string) => {
    setUpcomingBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        return { ...b, status: 'in-progress' as const };
      }
      return b;
    }));
    showToast(`Driver ${driverName} checked in. Charging session initiated.`);
  };

  // Add New Station Handler
  const handleCreateStation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStationForm.name || !newStationForm.address) {
      showToast('Please fill in station name and address.');
      return;
    }
    const newId = `st-${Date.now()}`;
    const totalPortsNum = Number(newStationForm.totalPorts) || 4;
    const powerKwNum = Number(newStationForm.powerKw) || 60;
    const rateNum = Number(newStationForm.ratePerKwh) || 18.5;

    const created: OwnerStation = {
      id: newId,
      name: newStationForm.name,
      address: newStationForm.address,
      city: newStationForm.city,
      status: 'online',
      totalPorts: totalPortsNum,
      availablePorts: totalPortsNum,
      activePorts: 0,
      powerKw: powerKwNum,
      ratePerKwh: rateNum,
      connectors: newStationForm.connectors.length > 0 ? newStationForm.connectors : ['CCS2', 'Type 2'],
      todayRevenue: 0,
      totalKwhToday: 0
    };

    // Initialize slots for the new station
    const newSlots: OwnerSlot[] = Array.from({ length: totalPortsNum }, (_, i) => ({
      id: Date.now() + i,
      slotNumber: i + 1,
      status: 'available',
      percentage: 0,
      estimatedTimeLeft: 'Ready for use'
    }));

    setStationSlotsMap(prev => ({ ...prev, [newId]: newSlots }));
    setOwnerStations(prev => [created, ...prev]);
    setActiveStationId(newId);
    setIsAddStationModalOpen(false);
    setNewStationForm({
      name: '',
      address: '',
      city: 'New Delhi',
      powerKw: 60,
      ratePerKwh: 18.50,
      totalPorts: 4,
      connectors: ['CCS2', 'Type 2']
    });
    showToast(`Successfully registered & activated ${created.name}!`);
  };

  // Filtered lists based on active selection & tabs
  const filteredStations = selectedStationFilter === 'all'
    ? ownerStations
    : ownerStations.filter(st => st.city.toLowerCase() === selectedStationFilter.toLowerCase());

  // Station specific bookings
  const stationUpcomingBookings = upcomingBookings.filter(b => 
    b.stationId === activeStation.id || 
    b.stationName?.toLowerCase() === activeStation.name.toLowerCase()
  );

  // Station specific payment logs
  const stationPaymentLogs = paymentLogs.filter(p => 
    p.stationId === activeStation.id || 
    p.stationName.toLowerCase() === activeStation.name.toLowerCase()
  );

  const filteredPayments = (stationPaymentLogs.length > 0 ? stationPaymentLogs : paymentLogs).filter(p =>
    p.transactionId.toLowerCase().includes(paymentSearch.toLowerCase()) ||
    p.driverName.toLowerCase().includes(paymentSearch.toLowerCase()) ||
    p.stationName.toLowerCase().includes(paymentSearch.toLowerCase())
  );

  // Dynamic calculated revenue numbers for active station
  const stationGrossRevenue = activeStation.todayRevenue > 0
    ? Math.round(activeStation.todayRevenue * 24.5)
    : (activeStation.id === 'st-nx' ? 0 : 185400);

  const stationNetPayout = Math.round(stationGrossRevenue * 0.90);

  // Reusable Station Selector Component (Rendered at top of Overview, Revenue, and Analytics views)
  const StationSelectorChipBar = () => (
    <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#bccbb9]/30 shadow-xs flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 flex-wrap">
        <span className="text-xs font-bold text-[#545f73] uppercase tracking-wider flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[18px] text-[#006e2f]">pin_drop</span>
          Viewing Station:
        </span>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-3 py-1 bg-emerald-50 text-[#006e2f] border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs">
            <span className={`w-2 h-2 rounded-full ${activeStation.status === 'online' ? 'bg-[#006e2f] animate-pulse' : 'bg-amber-500'}`}></span>
            {activeStation.name}
          </span>
          <span className="text-xs text-[#545f73] font-medium hidden sm:inline">
            ({activeStation.city} • {activeStation.powerKw} kW • {activeStation.totalPorts} Bays • ₹{activeStation.ratePerKwh.toFixed(2)}/kWh)
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="station-quick-switch" className="text-xs font-bold text-[#545f73]">Switch Hub:</label>
        <select
          id="station-quick-switch"
          value={activeStationId}
          onChange={(e) => {
            setActiveStationId(e.target.value);
            const sel = ownerStations.find(s => s.id === e.target.value);
            if (sel) showToast(`Viewing telemetry for ${sel.name}`);
          }}
          className="bg-[#eff4ff] hover:bg-[#dce9ff] text-[#0b1c30] text-xs font-bold px-3 py-1.5 rounded-xl border border-[#bccbb9]/30 outline-hidden cursor-pointer"
        >
          {ownerStations.map((st) => (
            <option key={st.id} value={st.id}>
              {st.name} ({st.city}) {st.id === activeStationId ? '✓' : ''}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#f8f9ff] text-[#0b1c30] w-full">
      {/* ------------------------------------------------------------- */}
      {/* MOBILE TOP BAR (For Small Screens)                            */}
      {/* ------------------------------------------------------------- */}
      <div className="md:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#bccbb9]/30 px-4 py-3 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#006e2f] flex items-center justify-center text-white shadow-xs">
            <span className="material-symbols-outlined text-[20px]">bolt</span>
          </div>
          <div>
            <div className="text-base font-bold text-[#006e2f] leading-tight">EVConnect Pro</div>
            <div className="text-[10px] text-[#545f73] font-medium">Station Owner Hub</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="w-10 h-10 rounded-xl bg-[#eff4ff] flex items-center justify-center text-[#0b1c30]"
            aria-label="Toggle Menu"
          >
            <span className="material-symbols-outlined text-[22px]">
              {isMobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 1. SINGLE COHESIVE LEFT-HAND SIDEBAR NAVIGATION               */}
      {/* ------------------------------------------------------------- */}
      <aside
        id="station-owner-sidebar"
        className={`w-full md:w-64 bg-white md:bg-[#eff4ff]/70 border-r border-[#bccbb9]/30 flex flex-col justify-between p-4 md:p-5 shrink-0 z-30 transition-all ${
          isMobileMenuOpen ? 'block' : 'hidden md:flex'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="px-2 py-2 mb-6 hidden md:flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#006e2f] flex items-center justify-center text-white shadow-xs">
              <span className="material-symbols-outlined text-[22px]">bolt</span>
            </div>
            <div>
              <div className="text-lg font-bold text-[#006e2f] leading-tight">EVConnect Pro</div>
              <div className="text-[11px] text-[#545f73] font-semibold tracking-wide uppercase">
                Owner Dashboard
              </div>
            </div>
          </div>

          {/* EXACTLY 4 COHESIVE NAVIGATION TABS */}
          <div className="space-y-1.5" id="owner-navigation-menu">
            {/* 1. Overview */}
            <button
              onClick={() => {
                setCurrentOwnerTab('overview');
                setIsMobileMenuOpen(false);
              }}
              id="owner-tab-overview"
              className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-sm flex items-center gap-3 transition-all cursor-pointer ${
                currentOwnerTab === 'overview'
                  ? 'bg-[#006e2f] text-white shadow-sm font-bold'
                  : 'text-[#545f73] hover:bg-[#dce9ff] hover:text-[#006e2f]'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">dashboard</span>
              <span>Overview</span>
            </button>

            {/* 2. My Stations */}
            <button
              onClick={() => {
                setCurrentOwnerTab('stations');
                setIsMobileMenuOpen(false);
              }}
              id="owner-tab-stations"
              className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-sm flex items-center gap-3 transition-all cursor-pointer ${
                currentOwnerTab === 'stations'
                  ? 'bg-[#006e2f] text-white shadow-sm font-bold'
                  : 'text-[#545f73] hover:bg-[#dce9ff] hover:text-[#006e2f]'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">ev_station</span>
              <div className="flex-1 flex items-center justify-between">
                <span>My Stations</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    currentOwnerTab === 'stations'
                      ? 'bg-white/20 text-white'
                      : 'bg-emerald-100 text-[#006e2f]'
                  }`}
                >
                  {ownerStations.length}
                </span>
              </div>
            </button>

            {/* 3. Revenue */}
            <button
              onClick={() => {
                setCurrentOwnerTab('revenue');
                setIsMobileMenuOpen(false);
              }}
              id="owner-tab-revenue"
              className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-sm flex items-center gap-3 transition-all cursor-pointer ${
                currentOwnerTab === 'revenue'
                  ? 'bg-[#006e2f] text-white shadow-sm font-bold'
                  : 'text-[#545f73] hover:bg-[#dce9ff] hover:text-[#006e2f]'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">payments</span>
              <span>Revenue (₹)</span>
            </button>

            {/* 4. Analytics */}
            <button
              onClick={() => {
                setCurrentOwnerTab('analytics');
                setIsMobileMenuOpen(false);
              }}
              id="owner-tab-analytics"
              className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-sm flex items-center gap-3 transition-all cursor-pointer ${
                currentOwnerTab === 'analytics'
                  ? 'bg-[#006e2f] text-white shadow-sm font-bold'
                  : 'text-[#545f73] hover:bg-[#dce9ff] hover:text-[#006e2f]'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">analytics</span>
              <span>Analytics</span>
            </button>
          </div>
        </div>

        {/* Bottom Section: Pro Upgrade Banner & Account Controls */}
        <div className="space-y-3 pt-6 border-t border-[#bccbb9]/30 mt-6">
          {/* Owner Plan Widget */}
          <div className="p-3.5 bg-white rounded-2xl border border-[#bccbb9]/30 shadow-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-bold text-[#006e2f] uppercase tracking-wider">
                Commercial Pro Plan
              </span>
              <span className="w-2 h-2 rounded-full bg-[#006e2f] animate-pulse"></span>
            </div>
            <p className="text-[11px] text-[#545f73] leading-relaxed mb-2.5">
              OCPP 2.0.1 smart load balancing & automated grid tariff switching.
            </p>
            <div className="text-[10px] text-[#006e2f] font-bold bg-emerald-50 px-2 py-1 rounded-md text-center border border-emerald-200">
              Active Tier: Enterprise Hub
            </div>
          </div>

          {/* User Account / Navigation Switches */}
          <div className="space-y-1">
            <button
              onClick={onBackToDriver}
              id="owner-back-to-driver-btn"
              className="w-full text-left px-3.5 py-2.5 text-xs font-bold text-[#006e2f] hover:bg-white rounded-xl flex items-center gap-2.5 cursor-pointer transition-colors border border-transparent hover:border-[#bccbb9]/30"
            >
              <span className="material-symbols-outlined text-[20px]">directions_car</span>
              <span>Switch to Driver Mode</span>
            </button>

            {onOpenAuth && (
              <button
                onClick={onOpenAuth}
                id="owner-switch-account-btn"
                className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-[#545f73] hover:text-[#0b1c30] hover:bg-white rounded-xl flex items-center gap-2.5 cursor-pointer transition-colors border border-transparent hover:border-[#bccbb9]/30"
              >
                <span className="material-symbols-outlined text-[20px]">sync_alt</span>
                <span>Switch Account / Sign In</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* ------------------------------------------------------------- */}
      {/* 2. MAIN WORKSPACE PANEL (STATE-BASED VIEW ROUTING)            */}
      {/* ------------------------------------------------------------- */}
      <main className="flex-1 p-4 sm:p-6 md:p-10 overflow-y-auto min-w-0">
        {/* Top Header Row */}
        <header className="flex justify-between items-start md:items-end mb-8 flex-wrap gap-4 border-b border-[#bccbb9]/20 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#006e2f] font-bold text-[11px] uppercase tracking-wider">
                Commercial Station Hub
              </span>
              <span className="text-xs text-[#545f73] font-medium">
                {currentUser?.gstin ? `GST: ${currentUser.gstin}` : 'GST: 07AAAAA0000A1Z5'}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0b1c30]">
              {currentUser?.companyName || 'PowerGrid Hub Central'}
            </h1>
            <p className="text-sm text-[#545f73] mt-1">
              Logged in as <strong className="text-[#0b1c30]">{currentUser?.name || 'Vikram Singhania'}</strong> • Real-time telemetry, grid tariffs & EV reservations.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* DUPLICATE "ADD NEW STATION" BUTTON IN OVERVIEW/MAIN HEADER AS REQUESTED */}
            <button
              onClick={() => setIsAddStationModalOpen(true)}
              id="header-add-station-trigger-btn"
              className="px-4 py-2.5 bg-[#006e2f] hover:bg-[#005223] text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
              <span>Add New Station</span>
            </button>

            <button
              onClick={() => showToast('All commercial fast-charging ports online. Optimal 415V 3-phase grid power.')}
              className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#545f73] hover:text-[#006e2f] shadow-xs border border-[#bccbb9]/30 cursor-pointer"
              title="Station Notifications"
            >
              <span className="material-symbols-outlined text-[20px]">notifications</span>
            </button>
            
            <div className="flex items-center gap-2.5 bg-white p-1.5 pr-4 rounded-full border border-[#bccbb9]/30 shadow-xs">
              <img
                src={currentUser?.avatarUrl || "https://lh3.googleusercontent.com/aida-public/AB6AXuB7gIrOBUGtjCEq4Kw_mllBf9wMh0F_qPGl-F9PCdOSBYtVCHTG6mU-dvWDquKBlxs-fE2sS_wR2dh8XjJ6JI9RtyA5F3aqOygFBd1aEjMRsnFkWgNy91WRHyd2f0OQOCSLzaMgLQkh_ZhlrY9uBCzQLDSX8idZImwS1eyM7iCjbRTLnKpBD2oVuwyASWj8va2IEKFJXtOXg-ik-Ro3rgqsGICWhsgJvk8FyZAng0LpTGw1WOvKvLf8"}
                alt="Owner Avatar"
                className="w-9 h-9 rounded-full object-cover shadow-xs ring-2 ring-[#006e2f]/20"
              />
              <div className="text-left">
                <div className="text-xs font-bold text-[#0b1c30] leading-tight">
                  {currentUser?.name || "Vikram Singhania"}
                </div>
                <div className="text-[10px] text-[#006e2f] font-semibold">Station Owner Pro</div>
              </div>
            </div>
          </div>
        </header>

        {/* ----------------------------------------------------------- */}
        {/* TAB 1: OVERVIEW                                             */}
        {/* ----------------------------------------------------------- */}
        {currentOwnerTab === 'overview' && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-200">
            {/* Global Active Station Indicator / Dropdown Selector */}
            <StationSelectorChipBar />

            {/* Live Status Telemetry Bar filtered for Active Station */}
            <div className="bg-[#eff4ff] p-4 rounded-2xl border border-[#bccbb9]/30 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${activeStation.status === 'online' ? 'bg-[#006e2f] animate-pulse' : 'bg-amber-500'}`}></div>
                <span className="text-xs font-bold text-[#0b1c30]">
                  {activeStation.name} Telemetry: <span className={activeStation.status === 'online' ? 'text-[#006e2f]' : 'text-amber-600'}>
                    {activeStation.status === 'online' ? 'OPTIMAL (415V 3-Phase • 50 Hz)' : 'SCHEDULED MAINTENANCE'}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold text-[#545f73] flex-wrap">
                <span>Active Load: <strong className="text-[#0b1c30]">{activeStation.status === 'online' ? Math.round(activeStation.powerKw * 0.72) : 0} kW / {activeStation.powerKw} kW</strong></span>
                <span>•</span>
                <span>Live Efficiency: <strong className="text-[#006e2f]">{activeStation.status === 'online' ? '98.6%' : '0%'}</strong></span>
                <span>•</span>
                <span>Tariff: <strong className="text-[#0b1c30]">₹{activeStation.ratePerKwh.toFixed(2)}/kWh</strong></span>
              </div>
            </div>

            {/* Bento Grid: Station Status & Today's Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Station Slots Overview (8 cols) */}
              <div className="lg:col-span-8 bg-white rounded-3xl shadow-xs p-6 border border-[#bccbb9]/30 flex flex-col justify-between">
                <div className="flex justify-between items-center mb-6 flex-wrap gap-2">
                  <div>
                    <h2 className="text-xl font-bold text-[#0b1c30]">Charging Bays ({activeStation.name})</h2>
                    <p className="text-xs text-[#545f73]">Real-time bay telemetry & live occupancy control for {activeStation.address}</p>
                  </div>
                  <span className="text-xs font-semibold bg-emerald-50 text-[#006e2f] px-3 py-1 rounded-full border border-emerald-200">
                    {activeStation.city} • {activeStation.totalPorts} Bays
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activeSlots.map((slot) => {
                    const isCharging = slot.status === 'charging';
                    return (
                      <div
                        key={slot.id}
                        onClick={() => toggleSlotStatus(slot.id)}
                        className="bg-[#f8f9ff] p-4 rounded-2xl border border-[#bccbb9]/30 flex flex-col justify-between cursor-pointer hover:border-[#006e2f] hover:shadow-xs transition-all group"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-xs ${
                              isCharging ? 'bg-emerald-100 text-[#006e2f]' : 'bg-[#eff4ff] text-[#545f73]'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[20px]">
                              {isCharging ? 'ev_charger' : 'power_off'}
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-[#545f73] bg-[#dce9ff] px-2.5 py-0.5 rounded-lg">
                            Slot {slot.slotNumber}
                          </span>
                        </div>

                        <div>
                          <div className="text-base font-bold text-[#0b1c30] flex items-center justify-between">
                            <span>{isCharging ? 'Charging Active' : 'Available'}</span>
                            <span className="text-[11px] text-[#006e2f] font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                              Toggle
                            </span>
                          </div>

                          {isCharging ? (
                            <>
                              <div className="w-full bg-[#dce9ff] h-2 rounded-full mt-2 overflow-hidden">
                                <div
                                  className="bg-[#006e2f] h-full rounded-full transition-all duration-500"
                                  style={{ width: `${slot.percentage || 65}%` }}
                                ></div>
                              </div>
                              <div className="text-xs text-[#545f73] mt-1.5 flex justify-between font-medium">
                                <span>{slot.percentage || 65}% • {slot.vehicleModel || 'Connected'}</span>
                                <span className="font-bold text-[#006e2f]">{slot.estimatedTimeLeft || 'Est. 20m'}</span>
                              </div>
                            </>
                          ) : (
                            <div className="text-xs text-[#545f73] mt-1.5">Ready for next driver</div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 pt-4 border-t border-[#bccbb9]/20 flex items-center justify-between text-xs text-[#545f73]">
                  <span>Click any slot card to toggle live charging test state</span>
                  <span className="font-bold text-[#0b1c30] flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#006e2f] inline-block"></span>
                    {occupiedCount} of {activeSlots.length} slots occupied
                  </span>
                </div>
              </div>

              {/* Today's Activity Summary (4 cols) Filtered for Active Station */}
              <div className="lg:col-span-4 bg-white rounded-3xl shadow-xs p-6 border border-[#bccbb9]/30 flex flex-col justify-between">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-[#0b1c30]">Today's Activity</h2>
                    <p className="text-[11px] text-[#545f73]">{activeStation.name}</p>
                  </div>
                  <span className="text-xs font-bold text-[#006e2f] bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
                    ₹{activeStation.todayRevenue.toLocaleString('en-IN')} Revenue
                  </span>
                </div>

                <div className="flex-1 flex flex-col justify-center gap-3">
                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f8f9ff] border border-[#bccbb9]/30">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center text-[#006e2f]">
                        <span className="material-symbols-outlined text-[20px]">task_alt</span>
                      </div>
                      <span className="text-sm font-semibold text-[#0b1c30]">Completed Sessions</span>
                    </div>
                    <div className="text-2xl font-bold text-[#006e2f]">
                      {activeStation.status === 'online' ? Math.round(activeStation.todayRevenue / 600) + 12 : 0}
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f8f9ff] border border-[#bccbb9]/30">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#eff4ff] flex items-center justify-center text-[#545f73]">
                        <span className="material-symbols-outlined text-[20px]">bolt</span>
                      </div>
                      <span className="text-sm font-semibold text-[#0b1c30]">In-Progress Bays</span>
                    </div>
                    <div className="text-2xl font-bold text-[#0b1c30]">{occupiedCount}</div>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f8f9ff] border border-[#bccbb9]/30">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center text-purple-700">
                        <span className="material-symbols-outlined text-[20px]">calendar_month</span>
                      </div>
                      <span className="text-sm font-semibold text-[#0b1c30]">Upcoming Booked</span>
                    </div>
                    <div className="text-2xl font-bold text-purple-700">{stationUpcomingBookings.length}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Upcoming Bookings Filtered for Active Station */}
            <div className="bg-white rounded-3xl shadow-xs p-6 border border-[#bccbb9]/30">
              <div className="flex justify-between items-center mb-5 border-b border-[#bccbb9]/20 pb-4 flex-wrap gap-2">
                <div>
                  <h2 className="text-xl font-bold text-[#0b1c30]">Upcoming Bookings at {activeStation.name}</h2>
                  <p className="text-xs text-[#545f73]">
                    Confirmed EV driver charging reservations & scheduled bay slots
                  </p>
                </div>
                <span className="text-xs font-bold text-[#006e2f] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  {stationUpcomingBookings.length} Confirmed Sessions
                </span>
              </div>

              {stationUpcomingBookings.length === 0 ? (
                <div className="p-8 text-center bg-[#f8f9ff] rounded-2xl border border-dashed border-[#bccbb9]/40">
                  <span className="material-symbols-outlined text-4xl text-[#545f73]/50 mb-2">event_available</span>
                  <div className="text-sm font-bold text-[#0b1c30]">No immediate upcoming bookings scheduled for {activeStation.name}</div>
                  <p className="text-xs text-[#545f73] mt-1">All {activeStation.totalPorts} charging ports are open for walk-in drivers or instant app reservations.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {stationUpcomingBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="p-4 rounded-2xl bg-[#f8f9ff] border border-[#bccbb9]/30 hover:border-[#006e2f]/50 hover:shadow-xs transition-all flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={booking.driverAvatar}
                            alt={booking.driverName}
                            className="w-12 h-12 rounded-full object-cover ring-2 ring-[#006e2f]/20 shrink-0"
                          />
                          <div>
                            <div className="text-base font-bold text-[#0b1c30]">{booking.driverName}</div>
                            <div className="text-xs text-[#545f73] flex items-center gap-1 mt-0.5">
                              <span className="material-symbols-outlined text-[16px] text-[#006e2f]">
                                directions_car
                              </span>
                              <span>{booking.vehicleModel}</span>
                            </div>
                          </div>
                        </div>

                        <span
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-full capitalize ${
                            booking.status === 'in-progress'
                              ? 'bg-emerald-100 text-[#004b1e]'
                              : 'bg-[#dce9ff] text-[#006e2f]'
                          }`}
                        >
                          {booking.status === 'arriving-soon' ? 'Arriving in 25m' : 'Confirmed Slot'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs bg-white p-3 rounded-xl border border-[#bccbb9]/20">
                        <div>
                          <div className="text-[10px] text-[#545f73] uppercase font-bold">Selected Slot</div>
                          <div className="font-semibold text-[#0b1c30]">{booking.selectedSlot}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#545f73] uppercase font-bold">Booked Time</div>
                          <div className="font-semibold text-[#006e2f]">{booking.timeSlot}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#545f73] uppercase font-bold">Energy Est.</div>
                          <div className="font-semibold text-[#0b1c30]">{booking.energyEstKwh} kWh</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#545f73] uppercase font-bold">Total Prepaid</div>
                          <div className="font-bold text-[#006e2f]">₹{booking.totalAmount.toFixed(2)}</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#bccbb9]/20">
                        <span className="text-[11px] text-[#545f73]">
                          {booking.driverPhone || 'Verified Driver Profile'}
                        </span>
                        {booking.status !== 'in-progress' ? (
                          <button
                            onClick={() => handleCheckInBooking(booking.id, booking.driverName)}
                            className="px-4 py-2 bg-[#006e2f] hover:bg-[#005223] text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                          >
                            <span className="material-symbols-outlined text-[16px]">how_to_reg</span>
                            <span>Check-in Driver</span>
                          </button>
                        ) : (
                          <span className="text-xs font-bold text-[#006e2f] flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-[#006e2f] animate-ping"></span>
                            Charging In Progress
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------- */}
        {/* TAB 2: MY STATIONS (INTERACTIVE SELECTION + HIGHLIGHT)       */}
        {/* ----------------------------------------------------------- */}
        {currentOwnerTab === 'stations' && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-200">
            {/* Action & Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-[#bccbb9]/30 shadow-xs">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xs font-bold text-[#545f73] uppercase tracking-wider">
                  Filter by City:
                </span>
                {['all', 'New Delhi', 'Gurugram', 'Noida'].map((city) => (
                  <button
                    key={city}
                    onClick={() => setSelectedStationFilter(city)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      selectedStationFilter.toLowerCase() === city.toLowerCase()
                        ? 'bg-[#006e2f] text-white shadow-xs'
                        : 'bg-[#eff4ff] text-[#545f73] hover:bg-[#dce9ff]'
                    }`}
                  >
                    {city === 'all' ? 'All Cities' : city}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setIsAddStationModalOpen(true)}
                id="owner-add-station-trigger-btn"
                className="px-5 py-2.5 bg-[#006e2f] hover:bg-[#005223] text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-xs transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">add_circle</span>
                <span>Add New Station</span>
              </button>
            </div>

            {/* Station Selection Info Notice */}
            <div className="bg-emerald-50/70 border border-emerald-200/80 p-3.5 rounded-2xl flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-[#004b1e] font-semibold">
                <span className="material-symbols-outlined text-[20px] text-[#006e2f]">info</span>
                <span>Click any station card below to set it as the active station across your Overview, Revenue, and Analytics dashboards.</span>
              </div>
              <span className="text-xs font-bold text-[#006e2f] bg-white px-2.5 py-1 rounded-lg border border-emerald-200 shadow-2xs">
                Active: {activeStation.name}
              </span>
            </div>

            {/* Station Cards Grid with Interactive Active Highlight */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {filteredStations.map((station) => {
                const isSelected = activeStationId === station.id;
                return (
                  <div
                    key={station.id}
                    onClick={() => {
                      setActiveStationId(station.id);
                      showToast(`Active station set to ${station.name}`);
                    }}
                    className={`rounded-3xl p-6 flex flex-col justify-between gap-5 relative overflow-hidden transition-all cursor-pointer ${
                      isSelected
                        ? 'border-2 border-emerald-500 bg-emerald-500/5 ring-2 ring-emerald-500/20 shadow-md'
                        : 'border border-[#bccbb9]/30 bg-white hover:border-[#006e2f]/50 hover:shadow-xs'
                    }`}
                  >
                    <div>
                      {/* Active Status Header Badge */}
                      <div className="flex justify-between items-start mb-3 gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            {isSelected ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#006e2f] text-white flex items-center gap-1 shadow-xs">
                                <span className="material-symbols-outlined text-[13px]">check_circle</span>
                                ACTIVE SELECTED
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#eff4ff] text-[#545f73]">
                                Click to Select
                              </span>
                            )}
                          </div>
                          <h3 className="text-lg font-bold text-[#0b1c30] group-hover:text-[#006e2f] transition-colors truncate">
                            {station.name}
                          </h3>
                          <p className="text-xs text-[#545f73] mt-0.5 flex items-center gap-1">
                            <span className="material-symbols-outlined text-[15px] text-[#006e2f]">location_on</span>
                            <span className="truncate">{station.address}</span>
                          </p>
                        </div>

                        {/* Online/Offline Toggle Switch (stopPropagation so card click isn't triggered) */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleStationOnline(station.id);
                          }}
                          className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shrink-0 ${
                            station.status === 'online'
                              ? 'bg-emerald-100 text-[#004b1e] hover:bg-emerald-200'
                              : 'bg-red-100 text-red-700 hover:bg-red-200'
                          }`}
                          title="Click to toggle Station Online/Offline"
                        >
                          <span className={`w-2 h-2 rounded-full ${station.status === 'online' ? 'bg-[#006e2f]' : 'bg-red-600'}`}></span>
                          {station.status === 'online' ? 'Online' : 'Offline'}
                        </button>
                      </div>

                      {/* Stats row */}
                      <div className="grid grid-cols-3 gap-2 bg-[#f8f9ff] p-3.5 rounded-2xl border border-[#bccbb9]/30 my-4 text-center">
                        <div>
                          <div className="text-[10px] text-[#545f73] uppercase font-bold">Total Ports</div>
                          <div className="text-base font-extrabold text-[#0b1c30] mt-0.5">{station.totalPorts} Bays</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#545f73] uppercase font-bold">Power</div>
                          <div className="text-base font-extrabold text-[#006e2f] mt-0.5">{station.powerKw} kW</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#545f73] uppercase font-bold">Today kWh</div>
                          <div className="text-base font-extrabold text-[#0b1c30] mt-0.5">{station.totalKwhToday}</div>
                        </div>
                      </div>

                      {/* Tariff Editor */}
                      <div className="bg-[#eff4ff] p-3.5 rounded-2xl border border-[#bccbb9]/30 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-[#545f73] uppercase font-bold block">Base Rate / kWh</span>
                          {editingTariffId === station.id ? (
                            <div className="flex items-center gap-2 mt-1" onClick={(e) => e.stopPropagation()}>
                              <span className="text-sm font-bold text-[#0b1c30]">₹</span>
                              <input
                                type="number"
                                step="0.5"
                                value={tempTariff}
                                onChange={(e) => setTempTariff(parseFloat(e.target.value) || 0)}
                                className="w-20 px-2 py-1 bg-white border border-[#006e2f] rounded-lg text-xs font-bold text-[#0b1c30]"
                              />
                              <button
                                onClick={() => handleSaveTariff(station.id)}
                                className="p-1 px-2 bg-[#006e2f] text-white rounded-lg text-xs font-bold hover:bg-[#005223]"
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <span className="text-base font-extrabold text-[#006e2f]">
                              ₹{station.ratePerKwh.toFixed(2)}/kWh
                            </span>
                          )}
                        </div>

                        {editingTariffId !== station.id && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingTariffId(station.id);
                              setTempTariff(station.ratePerKwh);
                            }}
                            className="text-xs font-bold text-[#006e2f] bg-white hover:bg-emerald-50 px-3 py-1.5 rounded-xl border border-[#bccbb9]/30 transition-colors cursor-pointer"
                          >
                            Edit Rate
                          </button>
                        )}
                      </div>

                      {/* Supported Connectors */}
                      <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-bold text-[#545f73] mr-1">Connectors:</span>
                        {station.connectors.map((c) => (
                          <span key={c} className="text-[10px] font-bold bg-[#dce9ff] text-[#0b1c30] px-2 py-0.5 rounded-md">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Card Bottom Activity Status & Selection Button */}
                    <div className="pt-3 border-t border-[#bccbb9]/20 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-[#545f73] block text-[10px]">Today's Revenue</span>
                        <span className="font-bold text-[#006e2f]">₹{station.todayRevenue.toFixed(2)}</span>
                      </div>
                      
                      {isSelected ? (
                        <span className="text-xs font-bold text-[#006e2f] flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px]">visibility</span>
                          Viewing in Dashboards
                        </span>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveStationId(station.id);
                            showToast(`Switched active station to ${station.name}`);
                          }}
                          className="px-3 py-1.5 bg-[#eff4ff] hover:bg-[#dce9ff] text-[#006e2f] rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <span>Select Station</span>
                          <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------- */}
        {/* TAB 3: REVENUE (FILTERED FOR ACTIVE STATION)                */}
        {/* ----------------------------------------------------------- */}
        {currentOwnerTab === 'revenue' && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-200">
            {/* Global Active Station Indicator / Dropdown Selector */}
            <StationSelectorChipBar />

            {/* Financial Metrics Cards (4 KPIs tailored for Active Station) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-3xl border border-[#bccbb9]/30 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between text-[#545f73] mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Gross Revenue (Aug)</span>
                  <span className="material-symbols-outlined text-[20px] text-[#006e2f]">currency_rupee</span>
                </div>
                <div className="text-3xl font-extrabold text-[#0b1c30] tracking-tight">
                  ₹{stationGrossRevenue.toLocaleString('en-IN')}
                </div>
                <div className="text-xs font-semibold text-[#006e2f] mt-2 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">trending_up</span>
                  +18.4% vs last month
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-[#bccbb9]/30 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between text-[#545f73] mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Today's Earnings</span>
                  <span className="material-symbols-outlined text-[20px] text-[#006e2f]">today</span>
                </div>
                <div className="text-3xl font-extrabold text-[#006e2f] tracking-tight">
                  ₹{activeStation.todayRevenue.toLocaleString('en-IN')}
                </div>
                <div className="text-xs text-[#545f73] mt-2">
                  {activeStation.todayRevenue > 0 ? `${Math.round(activeStation.todayRevenue / 600) + 12} completed sessions` : '0 sessions'}
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-[#bccbb9]/30 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between text-[#545f73] mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Avg Tariff Yield</span>
                  <span className="material-symbols-outlined text-[20px] text-[#006e2f]">electric_bolt</span>
                </div>
                <div className="text-3xl font-extrabold text-[#0b1c30] tracking-tight">
                  ₹{activeStation.ratePerKwh.toFixed(2)}<span className="text-sm font-normal text-[#545f73]">/kWh</span>
                </div>
                <div className="text-xs text-[#545f73] mt-2">Base configured station tariff</div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-[#bccbb9]/30 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between text-[#545f73] mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Net Payouts Settled</span>
                  <span className="material-symbols-outlined text-[20px] text-[#006e2f]">account_balance</span>
                </div>
                <div className="text-3xl font-extrabold text-[#0b1c30] tracking-tight">
                  ₹{stationNetPayout.toLocaleString('en-IN')}
                </div>
                <div className="text-xs text-[#006e2f] mt-2 font-semibold">Auto-settled via NEFT (T+1)</div>
              </div>
            </div>

            {/* Revenue Trend Visualizer & Payout Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Weekly Earnings Trend Bar Visualizer (8 cols) */}
              <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-[#bccbb9]/30 shadow-xs flex flex-col justify-between">
                <div className="flex justify-between items-center mb-6 flex-wrap gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-[#0b1c30]">Weekly Earnings: {activeStation.name} (₹)</h3>
                    <p className="text-xs text-[#545f73]">Daily revenue profile collected at this hub</p>
                  </div>
                  <span className="text-xs font-bold text-[#006e2f] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                    Avg. ₹{Math.round(stationGrossRevenue / 28).toLocaleString('en-IN')} / Day
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-3 items-end h-44 pt-6 pb-2">
                  {[
                    { day: 'Mon', multiplier: 0.75, height: '60%' },
                    { day: 'Tue', multiplier: 0.85, height: '70%' },
                    { day: 'Wed', multiplier: 0.95, height: '78%' },
                    { day: 'Thu', multiplier: 0.90, height: '75%' },
                    { day: 'Fri', multiplier: 1.10, height: '90%' },
                    { day: 'Sat', multiplier: 1.25, height: '100%' },
                    { day: 'Sun', multiplier: 1.00, height: '82%' }
                  ].map((item) => {
                    const dayAmt = Math.round((activeStation.todayRevenue || 12000) * item.multiplier);
                    return (
                      <div key={item.day} className="flex flex-col items-center gap-2 h-full justify-end group">
                        <span className="text-[10px] font-bold text-[#545f73] opacity-0 group-hover:opacity-100 transition-opacity">
                          ₹{(dayAmt / 1000).toFixed(1)}k
                        </span>
                        <div
                          className="w-full max-w-[36px] bg-gradient-to-t from-[#006e2f] to-emerald-400 rounded-t-xl transition-all group-hover:brightness-110"
                          style={{ height: item.height }}
                        ></div>
                        <span className="text-xs font-bold text-[#545f73]">{item.day}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Settlement Bank Card (4 cols) */}
              <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-[#bccbb9]/30 shadow-xs flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-[#0b1c30]">Bank Settlement</h3>
                    <span className="text-[10px] font-bold bg-emerald-100 text-[#006e2f] px-2.5 py-0.5 rounded-full">
                      VERIFIED A/C
                    </span>
                  </div>

                  <div className="bg-[#f8f9ff] p-4 rounded-2xl border border-[#bccbb9]/30 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#545f73]">Bank Name</span>
                      <strong className="text-[#0b1c30]">HDFC Bank Ltd</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#545f73]">Account No.</span>
                      <strong className="text-[#0b1c30]">•••• •••• 8492</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#545f73]">IFSC Code</span>
                      <strong className="text-[#0b1c30]">HDFC0001234</strong>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-[#bccbb9]/20">
                      <span className="text-[#545f73]">Next Auto-Payout</span>
                      <strong className="text-[#006e2f]">Tonight, 23:59 IST</strong>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => showToast(`Monthly GST & Payout Tax Statement downloaded for ${activeStation.name} (PDF).`)}
                  className="w-full py-3 bg-[#eff4ff] hover:bg-[#dce9ff] text-[#006e2f] rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer border border-[#bccbb9]/30"
                >
                  <span className="material-symbols-outlined text-[18px]">download</span>
                  <span>Download GST Statement</span>
                </button>
              </div>
            </div>

            {/* Checkout Payment Logs Table */}
            <div className="bg-white rounded-3xl shadow-xs p-6 border border-[#bccbb9]/30">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-5 border-b border-[#bccbb9]/20 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold text-[#0b1c30]">Checkout Payment Logs</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-[#006e2f]">
                      {activeStation.name}
                    </span>
                  </div>
                  <p className="text-xs text-[#545f73]">Itemized transactions, energy dispensed, and payment channels</p>
                </div>

                <div className="relative w-full sm:w-64">
                  <span className="absolute left-3 top-2.5 material-symbols-outlined text-[18px] text-[#545f73]">
                    search
                  </span>
                  <input
                    type="text"
                    placeholder="Search transaction ID..."
                    value={paymentSearch}
                    onChange={(e) => setPaymentSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-[#eff4ff] rounded-xl text-xs font-medium text-[#0b1c30] placeholder-[#545f73] border border-transparent focus:border-[#006e2f] outline-hidden"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#bccbb9]/30 text-[#545f73] font-bold uppercase tracking-wider">
                      <th className="pb-3 px-2">Transaction ID</th>
                      <th className="pb-3 px-2">Driver & Vehicle</th>
                      <th className="pb-3 px-2">Station & Slot</th>
                      <th className="pb-3 px-2">Energy (kWh)</th>
                      <th className="pb-3 px-2">Amount (₹)</th>
                      <th className="pb-3 px-2">Payment Method</th>
                      <th className="pb-3 px-2">Timestamp</th>
                      <th className="pb-3 px-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#bccbb9]/20">
                    {filteredPayments.map((p) => (
                      <tr key={p.id} className="hover:bg-[#f8f9ff] transition-colors">
                        <td className="py-3.5 px-2 font-mono font-bold text-[#0b1c30]">{p.transactionId}</td>
                        <td className="py-3.5 px-2">
                          <div className="font-bold text-[#0b1c30]">{p.driverName}</div>
                          <div className="text-[11px] text-[#545f73]">{p.vehicleModel}</div>
                        </td>
                        <td className="py-3.5 px-2">
                          <div className="font-medium text-[#0b1c30]">{p.stationName}</div>
                          <div className="text-[11px] text-[#545f73]">Slot {p.slotNumber}</div>
                        </td>
                        <td className="py-3.5 px-2 font-semibold text-[#0b1c30]">{p.energyKwh} kWh</td>
                        <td className="py-3.5 px-2 font-extrabold text-[#006e2f]">₹{p.amount.toFixed(2)}</td>
                        <td className="py-3.5 px-2 font-medium text-[#545f73]">{p.paymentMethod}</td>
                        <td className="py-3.5 px-2 text-[#545f73]">{p.timestamp}</td>
                        <td className="py-3.5 px-2">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-[#004b1e] uppercase">
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------- */}
        {/* TAB 4: ANALYTICS (FILTERED FOR ACTIVE STATION)              */}
        {/* ----------------------------------------------------------- */}
        {currentOwnerTab === 'analytics' && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-200">
            {/* Global Active Station Indicator / Dropdown Selector */}
            <StationSelectorChipBar />

            {/* Peak-Hour Charging Demand Chart (24h Histogram) */}
            <div className="bg-white p-6 rounded-3xl border border-[#bccbb9]/30 shadow-xs">
              <div className="flex justify-between items-center mb-6 flex-wrap gap-2">
                <div>
                  <h3 className="text-xl font-bold text-[#0b1c30]">Peak-Hour Charging Demand: {activeStation.name}</h3>
                  <p className="text-xs text-[#545f73]">Hour-by-hour power draw & utilization distribution ({activeStation.powerKw} kW Max Capacity)</p>
                </div>
                <span className="text-xs font-bold text-white bg-[#006e2f] px-3 py-1 rounded-full">
                  Peak Window: 17:00 – 21:00
                </span>
              </div>

              <div className="grid grid-cols-12 gap-2 items-end h-52 pt-8 pb-3">
                {[
                  { time: '02:00', load: 15, h: '15%' },
                  { time: '04:00', load: 10, h: '10%' },
                  { time: '06:00', load: 25, h: '25%' },
                  { time: '08:00', load: 55, h: '55%' },
                  { time: '10:00', load: 75, h: '75%' },
                  { time: '12:00', load: 60, h: '60%' },
                  { time: '14:00', load: 65, h: '65%' },
                  { time: '16:00', load: 80, h: '80%' },
                  { time: '18:00', load: 100, h: '100%', peak: true },
                  { time: '20:00', load: 95, h: '95%', peak: true },
                  { time: '22:00', load: 50, h: '50%' },
                  { time: '24:00', load: 30, h: '30%' }
                ].map((slot) => (
                  <div key={slot.time} className="flex flex-col items-center gap-1.5 h-full justify-end group">
                    <span className="text-[9px] font-bold text-[#545f73] opacity-0 group-hover:opacity-100 transition-opacity">
                      {activeStation.status === 'online' ? slot.load : 0}%
                    </span>
                    <div
                      className={`w-full max-w-[28px] rounded-t-lg transition-all group-hover:scale-105 ${
                        activeStation.status !== 'online'
                          ? 'bg-gray-200'
                          : slot.peak
                          ? 'bg-gradient-to-t from-emerald-600 to-cyan-400 ring-2 ring-emerald-300'
                          : 'bg-[#d3e4fe] group-hover:bg-[#006e2f]'
                      }`}
                      style={{ height: activeStation.status === 'online' ? slot.h : '5%' }}
                    ></div>
                    <span className="text-[10px] font-semibold text-[#545f73] truncate w-full text-center">
                      {slot.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Analytics Metric Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-3xl border border-[#bccbb9]/30 shadow-xs">
                <div className="text-xs font-bold text-[#545f73] uppercase mb-1">Average Port Utilization</div>
                <div className="text-3xl font-extrabold text-[#006e2f]">
                  {activeStation.status === 'online' ? '78.4%' : '0%'}
                </div>
                <p className="text-[11px] text-[#545f73] mt-2">Optimal throughput with zero bay bottleneck.</p>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-[#bccbb9]/30 shadow-xs">
                <div className="text-xs font-bold text-[#545f73] uppercase mb-1">Network Uptime</div>
                <div className="text-3xl font-extrabold text-[#0b1c30]">
                  {activeStation.status === 'online' ? '99.9%' : 'Maintenance'}
                </div>
                <p className="text-[11px] text-[#545f73] mt-2">Zero unplanned outages across all {activeStation.totalPorts} ports.</p>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-[#bccbb9]/30 shadow-xs">
                <div className="text-xs font-bold text-[#545f73] uppercase mb-1">Avg Session Duration</div>
                <div className="text-3xl font-extrabold text-[#0b1c30]">34.5 mins</div>
                <p className="text-[11px] text-[#545f73] mt-2">Fast turn-around DC chargers.</p>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-[#bccbb9]/30 shadow-xs">
                <div className="text-xs font-bold text-[#545f73] uppercase mb-1">CO2 Displaced (Green Impact)</div>
                <div className="text-3xl font-extrabold text-[#006e2f]">
                  {activeStation.totalKwhToday > 0 ? `${Math.round(activeStation.totalKwhToday * 7.4)} kg` : '3,480 kg'}
                </div>
                <p className="text-[11px] text-[#545f73] mt-2">Equivalent to planting 160+ urban trees.</p>
              </div>
            </div>

            {/* Power Consumption & Load Balancing Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-3xl border border-[#bccbb9]/30 shadow-xs space-y-4">
                <h4 className="text-lg font-bold text-[#0b1c30]">Power Consumption Breakdown ({activeStation.name})</h4>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span>Off-Peak Grid Hours (10 PM - 6 AM)</span>
                      <span className="text-[#006e2f]">58% ({Math.round((activeStation.totalKwhToday || 500) * 0.58)} kWh)</span>
                    </div>
                    <div className="w-full bg-[#eff4ff] h-2.5 rounded-full overflow-hidden">
                      <div className="bg-[#006e2f] h-full rounded-full w-[58%]"></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span>Peak Hours (5 PM - 9 PM)</span>
                      <span className="text-cyan-700">42% ({Math.round((activeStation.totalKwhToday || 500) * 0.42)} kWh)</span>
                    </div>
                    <div className="w-full bg-[#eff4ff] h-2.5 rounded-full overflow-hidden">
                      <div className="bg-cyan-500 h-full rounded-full w-[42%]"></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-[#bccbb9]/30 shadow-xs space-y-4">
                <h4 className="text-lg font-bold text-[#0b1c30]">OCPP 2.0.1 Smart Load Balancing</h4>
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs space-y-2">
                  <div className="font-bold text-[#004b1e] flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px]">verified</span>
                    Dynamic Phase & Transformer Protection Active
                  </div>
                  <p className="text-[11px] text-[#545f73] leading-relaxed">
                    Peak current throttles safely across {activeStation.totalPorts} bays when simultaneous high-draw sessions occur, avoiding sanction demand penalties.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ------------------------------------------------------------- */}
      {/* 3. ADD NEW STATION MODAL (SPACIOUS RESPONSIVE LAYOUT FIX)     */}
      {/* ------------------------------------------------------------- */}
      {isAddStationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-xl md:max-w-2xl bg-white p-6 md:p-8 rounded-2xl shadow-xl mx-auto flex flex-col gap-5 overflow-y-auto max-h-[85vh] relative animate-in zoom-in-95 border border-[#bccbb9]/30">
            {/* Modal Header */}
            <div className="flex justify-between items-center pb-4 border-b border-[#bccbb9]/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#006e2f] flex items-center justify-center text-white shadow-xs">
                  <span className="material-symbols-outlined text-[22px]">ev_station</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0b1c30]">Add New Charging Station</h3>
                  <p className="text-xs text-[#545f73]">Register a new commercial EV charging hub to your network</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddStationModalOpen(false)}
                className="w-9 h-9 rounded-xl bg-[#eff4ff] flex items-center justify-center text-[#545f73] hover:text-[#0b1c30] hover:bg-[#dce9ff] transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Form with Spacious 2-Column Responsive Layout */}
            <form onSubmit={handleCreateStation} className="flex flex-col gap-4">
              {/* Row 1: Station Name */}
              <div>
                <label className="text-xs font-bold text-[#545f73] block mb-1.5">
                  Station Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. South Ext HyperCharge Hub"
                  value={newStationForm.name}
                  onChange={(e) => setNewStationForm({ ...newStationForm, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#eff4ff] rounded-xl text-xs font-semibold text-[#0b1c30] placeholder-[#545f73]/60 border border-transparent focus:border-[#006e2f] focus:bg-white outline-hidden transition-all"
                />
              </div>

              {/* Row 2: Full Address */}
              <div>
                <label className="text-xs font-bold text-[#545f73] block mb-1.5">
                  Full Location Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ring Road, South Extension Part 2, New Delhi"
                  value={newStationForm.address}
                  onChange={(e) => setNewStationForm({ ...newStationForm, address: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#eff4ff] rounded-xl text-xs font-semibold text-[#0b1c30] placeholder-[#545f73]/60 border border-transparent focus:border-[#006e2f] focus:bg-white outline-hidden transition-all"
                />
              </div>

              {/* Row 3: City & Total Ports (2 cols) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#545f73] block mb-1.5">City Location</label>
                  <select
                    value={newStationForm.city}
                    onChange={(e) => setNewStationForm({ ...newStationForm, city: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#eff4ff] rounded-xl text-xs font-semibold text-[#0b1c30] border border-transparent focus:border-[#006e2f] focus:bg-white outline-hidden transition-all cursor-pointer"
                  >
                    <option value="New Delhi">New Delhi</option>
                    <option value="Gurugram">Gurugram</option>
                    <option value="Noida">Noida</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Mumbai">Mumbai</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#545f73] block mb-1.5">Total Charging Bays / Ports</label>
                  <input
                    type="number"
                    min="1"
                    max="16"
                    value={newStationForm.totalPorts}
                    onChange={(e) => setNewStationForm({ ...newStationForm, totalPorts: parseInt(e.target.value) || 1 })}
                    className="w-full px-4 py-2.5 bg-[#eff4ff] rounded-xl text-xs font-semibold text-[#0b1c30] border border-transparent focus:border-[#006e2f] focus:bg-white outline-hidden transition-all"
                  />
                </div>
              </div>

              {/* Row 4: Power Capacity & Base Rate (2 cols) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#545f73] block mb-1.5">Total Power Capacity (kW)</label>
                  <input
                    type="number"
                    min="22"
                    step="10"
                    value={newStationForm.powerKw}
                    onChange={(e) => setNewStationForm({ ...newStationForm, powerKw: parseInt(e.target.value) || 22 })}
                    className="w-full px-4 py-2.5 bg-[#eff4ff] rounded-xl text-xs font-semibold text-[#0b1c30] border border-transparent focus:border-[#006e2f] focus:bg-white outline-hidden transition-all"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#545f73] block mb-1.5">Base Rate (₹ / kWh)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newStationForm.ratePerKwh}
                    onChange={(e) => setNewStationForm({ ...newStationForm, ratePerKwh: parseFloat(e.target.value) || 15 })}
                    className="w-full px-4 py-2.5 bg-[#eff4ff] rounded-xl text-xs font-semibold text-[#0b1c30] border border-transparent focus:border-[#006e2f] focus:bg-white outline-hidden transition-all"
                  />
                </div>
              </div>

              {/* Row 5: Supported Connector Types */}
              <div>
                <label className="text-xs font-bold text-[#545f73] block mb-2">Supported Connector Standards</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {['CCS2', 'Type 2', 'GB/T', 'Bharat DC001'].map((conn) => {
                    const isChecked = newStationForm.connectors.includes(conn);
                    return (
                      <button
                        type="button"
                        key={conn}
                        onClick={() => {
                          const updated = isChecked
                            ? newStationForm.connectors.filter(c => c !== conn)
                            : [...newStationForm.connectors, conn];
                          setNewStationForm({ ...newStationForm, connectors: updated });
                        }}
                        className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          isChecked
                            ? 'bg-emerald-50 border-[#006e2f] text-[#006e2f]'
                            : 'bg-[#eff4ff] border-transparent text-[#545f73] hover:bg-[#dce9ff]'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {isChecked ? 'check_box' : 'check_box_outline_blank'}
                        </span>
                        <span>{conn}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-[#bccbb9]/20 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddStationModalOpen(false)}
                  className="flex-1 py-3 bg-[#eff4ff] text-[#545f73] hover:text-[#0b1c30] font-bold text-xs rounded-xl hover:bg-[#dce9ff] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#006e2f] hover:bg-[#005223] text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]">rocket_launch</span>
                  <span>Deploy & Activate Station</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Action Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#006e2f] text-white px-5 py-3.5 rounded-2xl shadow-2xl text-xs font-bold flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-3 border border-white/20">
          <span className="material-symbols-outlined text-[20px]">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
