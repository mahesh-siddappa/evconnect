import React, { useState, useEffect } from 'react';
import { ChargingStation, ActiveBooking, AuthUser, LanguageCode } from '../types';
import { UpcomingSessionModal } from '../components/UpcomingSessionModal';
import { t } from '../services/i18n';

interface DashboardPageProps {
  stations: ChargingStation[];
  activeBooking: ActiveBooking;
  onNavigateToBooking: (stationId?: string) => void;
  onNavigateToMap: () => void;
  onNavigateToTripPlanner: () => void;
  onOpenDiagnostics: () => void;
  onCancelBooking?: () => void;
  currentUser?: AuthUser;
  currentLang?: LanguageCode;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  stations,
  activeBooking,
  onNavigateToBooking,
  onNavigateToMap,
  onNavigateToTripPlanner,
  onOpenDiagnostics,
  onCancelBooking,
  currentUser,
  currentLang = 'en'
}) => {
  // Live simulated countdown for starts in
  const [timeLeft, setTimeLeft] = useState({ hours: 1, minutes: 44, seconds: 58 });
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = () => {
    const h = String(timeLeft.hours).padStart(2, '0');
    const m = String(timeLeft.minutes).padStart(2, '0');
    const s = String(timeLeft.seconds).padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const handleCancelSessionFromModal = () => {
    if (onCancelBooking) {
      onCancelBooking();
    }
  };

  const displayName = currentUser?.name ? currentUser.name.split(' ')[0] : 'Rahul';
  const displayVehicle = currentUser?.vehicleModel || 'Tata Nexon EV Max';

  return (
    <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-6 md:py-10 flex flex-col gap-8 relative">
      {/* Welcome Header */}
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#0b1c30]">
          Welcome back, {displayName}.
        </h1>
        <p className="text-base sm:text-lg text-[#545f73]">
          Your {displayVehicle} is at 62% charge. Ready for your next journey.
        </p>
      </header>

      {/* 1. SIDE-BY-SIDE GRID ROW: Vehicle Status (3/5) & Discover Nearby Places (2/5) */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
        {/* Left Column: Vehicle Status Container (Occupies 3/5 width on desktop) */}
        <div
          id="vehicle-status-central-card"
          className="lg:col-span-3 bg-white rounded-3xl shadow-xs border border-[#d3e4fe] p-6 sm:p-7 flex flex-col justify-between h-full relative overflow-hidden group hover:shadow-md transition-shadow"
        >
          {/* Subtle eco ambient gradient */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/10 rounded-bl-[120px] pointer-events-none -z-0"></div>

          <div className="flex flex-col gap-6 relative z-10">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-[#006e2f] shadow-xs shrink-0">
                  <span className="material-symbols-outlined text-[28px]">electric_car</span>
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#0b1c30]">Vehicle Status</h3>
                  <p className="text-xs text-[#545f73]">Tata Nexon EV Max • Telemetry Active</p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#006e2f] bg-emerald-50 border border-emerald-200 px-3.5 py-1 rounded-full flex items-center gap-1.5 shrink-0">
                <span className="w-2 h-2 rounded-full bg-[#006e2f] animate-pulse"></span>
                Connected
              </span>
            </div>

            {/* Battery Status Hero Bar */}
            <div className="flex flex-col gap-2.5 bg-[#eff4ff] p-4 sm:p-5 rounded-2xl border border-[#d3e4fe]">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-[#006e2f]">
                  <span className="material-symbols-outlined text-[24px] fill">battery_charging_60</span>
                  <span className="text-sm font-bold text-[#0b1c30]">State of Charge (SoC)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#006e2f] tracking-tight">62%</span>
                  <span className="text-xs font-semibold text-[#545f73] bg-white px-2.5 py-1 rounded-md border border-[#bccbb9]/40">
                    25.1 / 40.5 kWh
                  </span>
                </div>
              </div>
              <div className="w-full bg-white h-4 rounded-full overflow-hidden p-0.5 border border-[#bccbb9]/30">
                <div className="bg-linear-to-r from-emerald-500 to-[#006e2f] h-full w-[62%] rounded-full transition-all duration-500"></div>
              </div>
            </div>

            {/* Status Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 bg-[#f8f9ff] rounded-2xl border border-[#bccbb9]/30 flex flex-col gap-1">
                <div className="flex items-center gap-1 text-[#545f73]">
                  <span className="material-symbols-outlined text-[15px] text-emerald-700">schedule</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider">Charge Time</span>
                </div>
                <p className="text-base sm:text-lg font-bold text-[#0b1c30]">45 mins</p>
                <span className="text-[10px] text-[#545f73]">50kW DC Fast</span>
              </div>

              <div className="p-3.5 bg-[#f8f9ff] rounded-2xl border border-[#bccbb9]/30 flex flex-col gap-1">
                <div className="flex items-center gap-1 text-[#545f73]">
                  <span className="material-symbols-outlined text-[15px] text-emerald-700">distance</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider">Est. Range</span>
                </div>
                <p className="text-base sm:text-lg font-bold text-[#006e2f]">284 km</p>
                <span className="text-[10px] text-[#545f73]">Mixed drive</span>
              </div>

              <div className="p-3.5 bg-[#f8f9ff] rounded-2xl border border-[#bccbb9]/30 flex flex-col gap-1">
                <div className="flex items-center gap-1 text-[#545f73]">
                  <span className="material-symbols-outlined text-[15px] text-emerald-700">speed</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider">Efficiency</span>
                </div>
                <p className="text-base sm:text-lg font-bold text-[#0b1c30]">142 Wh/km</p>
                <span className="text-[10px] text-emerald-600 font-semibold">Optimal</span>
              </div>

              <div className="p-3.5 bg-[#f8f9ff] rounded-2xl border border-[#bccbb9]/30 flex flex-col gap-1">
                <div className="flex items-center gap-1 text-[#545f73]">
                  <span className="material-symbols-outlined text-[15px] text-emerald-700">health_and_safety</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider">Battery</span>
                </div>
                <p className="text-base sm:text-lg font-bold text-[#0b1c30]">98.4%</p>
                <span className="text-[10px] text-[#545f73]">12.4k km</span>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row gap-3 pt-5 mt-4 border-t border-[#bccbb9]/20 relative z-10">
            <button
              onClick={onOpenDiagnostics}
              id="view-full-diagnostics-btn"
              className="flex-1 py-3 border border-[#006e2f] text-[#006e2f] hover:bg-[#006e2f] hover:text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">health_and_safety</span>
              View Full Diagnostics
            </button>
            <button
              onClick={() => onNavigateToBooking(stations[0]?.id)}
              id="quick-find-charger-btn"
              className="flex-1 py-3 bg-[#006e2f] hover:bg-[#005223] text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">bolt</span>
              Book Immediate Slot
            </button>
          </div>
        </div>

        {/* Right Column: Discover Nearby Places Container (Occupies 2/5 width on desktop) */}
        <div
          id="discover-nearby-places-grid-card"
          onClick={onNavigateToMap}
          className="lg:col-span-2 bg-white rounded-3xl shadow-xs border border-[#d3e4fe] flex flex-col justify-between h-full relative overflow-hidden group cursor-pointer hover:shadow-md transition-shadow"
        >
          {/* Header */}
          <div className="p-5 sm:p-6 bg-white border-b border-[#d3e4fe] flex justify-between items-center z-20 relative">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#006e2f] flex items-center justify-center shadow-xs shrink-0">
                <span className="material-symbols-outlined text-[26px]">near_me</span>
              </div>
              <div>
                <h3 className="font-bold text-xl text-[#0b1c30]">Discover Nearby Places</h3>
                <p className="text-xs text-[#545f73]">Delhi NCR & Surrounding Highway Corridors</p>
              </div>
            </div>
            <span className="text-xs font-bold text-white bg-[#006e2f] px-3 py-1 rounded-full flex items-center gap-1.5 shrink-0">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
              LIVE MAP
            </span>
          </div>

          {/* Interactive Map Visual Stage */}
          <div className="flex-1 min-h-[220px] relative bg-[#eaf1ff] overflow-hidden">
            {/* SVG Grid & Highways */}
            <svg className="w-full h-full opacity-45" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="dashgrid-india-side" width="28" height="28" patternUnits="userSpaceOnUse">
                  <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#586377" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#dashgrid-india-side)" />
              {/* Highway lines */}
              <path d="M 30 70 Q 130 110 200 150 T 360 210" fill="none" stroke="#006e2f" strokeWidth="4" strokeDasharray="6 6" />
              <path d="M 130 20 L 190 150 L 290 240" fill="none" stroke="#93c5fd" strokeWidth="3" />
            </svg>

            {/* Pulsing Station Pins */}
            <div className="absolute top-[38%] left-[40%] -translate-x-1/2 -translate-y-1/2 group-hover:scale-110 transition-transform">
              <div className="w-9 h-9 rounded-full bg-[#006e2f] text-white flex items-center justify-center shadow-lg ring-4 ring-[#006e2f]/20 animate-bounce">
                <span className="material-symbols-outlined text-base fill">bolt</span>
              </div>
              <span className="absolute left-1/2 -translate-x-1/2 top-10 bg-white text-[#0b1c30] text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs border border-[#bccbb9]/40 whitespace-nowrap">
                Connaught Pl. (3/4 Open)
              </span>
            </div>

            <div className="absolute top-[68%] left-[72%] -translate-x-1/2 -translate-y-1/2 group-hover:scale-110 transition-transform">
              <div className="w-8 h-8 rounded-full bg-[#545f73] text-white flex items-center justify-center shadow-md">
                <span className="material-symbols-outlined text-xs">ev_station</span>
              </div>
              <span className="absolute left-1/2 -translate-x-1/2 top-9 bg-white text-[#545f73] text-[9px] font-semibold px-2 py-0.5 rounded-md shadow-xs border border-[#bccbb9]/40 whitespace-nowrap">
                Cyber Hub (Busy)
              </span>
            </div>

            {/* Map Zoom Controls */}
            <div className="absolute top-3.5 right-3.5 z-10 flex flex-col gap-1 pointer-events-none">
              <div className="w-7 h-7 rounded-lg bg-white shadow-xs flex items-center justify-center text-[#545f73] border border-[#d3e4fe]">
                <span className="material-symbols-outlined text-[15px]">add</span>
              </div>
              <div className="w-7 h-7 rounded-lg bg-white shadow-xs flex items-center justify-center text-[#545f73] border border-[#d3e4fe]">
                <span className="material-symbols-outlined text-[15px]">remove</span>
              </div>
            </div>

            <div className="absolute bottom-0 left-0 w-full p-3.5 bg-gradient-to-t from-white/95 to-transparent z-10 flex justify-between items-end">
              <div className="text-xs font-semibold text-[#0b1c30] bg-white/95 backdrop-blur-xs px-3 py-1 rounded-lg shadow-xs border border-[#d3e4fe]">
                4 Fast Charging Hubs nearby
              </div>
              <div className="text-[#006e2f] bg-white rounded-full p-2.5 shadow-sm border border-[#d3e4fe] group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[20px]">my_location</span>
              </div>
            </div>
          </div>

          {/* Card Footer Link */}
          <div className="p-4 bg-[#eff4ff] border-t border-[#d3e4fe] flex items-center justify-between text-xs sm:text-sm font-bold text-[#006e2f]">
            <span>Explore all charging hubs on interactive map</span>
            <span className="material-symbols-outlined text-base group-hover:translate-x-1.5 transition-transform">
              arrow_forward
            </span>
          </div>
        </div>
      </section>

      {/* 2. MY BOOKINGS SECTION (Re-labeled Section Header & Booking Card) */}
      <section id="my-bookings-section" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0b1c30]">
              My Bookings
            </h2>
            <p className="text-xs sm:text-sm text-[#545f73]">
              Active reservations, scheduled slots, and live session status.
            </p>
          </div>
          <button
            onClick={() => onNavigateToBooking()}
            id="book-new-slot-dashboard-btn"
            className="text-xs sm:text-sm font-bold text-[#006e2f] hover:text-[#005223] hover:underline flex items-center gap-1.5 cursor-pointer bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200"
          >
            <span>Book New Slot</span>
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
          </button>
        </div>

        {/* Upcoming Session Container */}
        <div className="bg-white rounded-3xl shadow-xs border border-[#d3e4fe] overflow-hidden relative group hover:shadow-md transition-shadow">
          {/* Decorative background accent */}
          <div className="absolute top-0 right-0 w-60 h-60 bg-emerald-500/10 rounded-bl-[120px] pointer-events-none -z-0"></div>

          <div className="p-6 sm:p-7 relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3 flex-wrap">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 shadow-xs ${
                    activeBooking.status === 'cancelled'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-[#006e2f] text-white'
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {activeBooking.status === 'cancelled' ? 'cancel' : 'calendar_today'}
                  </span>
                  {activeBooking.status === 'cancelled' ? 'Session Cancelled' : 'Upcoming Session'}
                </span>
                <span className="text-[#545f73] text-sm font-medium">{activeBooking.date}</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#0b1c30] mb-1.5">
                {activeBooking.stationName}
              </h3>
              <p className="text-sm text-[#545f73] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px] text-[#006e2f]">location_on</span>
                {activeBooking.stationAddress}
              </p>
            </div>

            {activeBooking.status !== 'cancelled' ? (
              <div className="bg-[#eff4ff] rounded-2xl p-4 sm:p-5 flex flex-col items-center min-w-[160px] border border-[#d3e4fe] self-stretch md:self-auto justify-center">
                <span className="text-[#545f73] text-xs font-bold uppercase tracking-wider mb-1">
                  Starts In
                </span>
                <div className="text-2xl sm:text-3xl font-bold text-[#006e2f] tracking-tight tabular-nums">
                  {formatCountdown()}
                </div>
                <span className="text-[10px] text-[#545f73] mt-0.5">Auto-nav ready</span>
              </div>
            ) : (
              <div className="bg-red-50 rounded-2xl p-4 sm:p-5 flex flex-col items-center min-w-[160px] border border-red-200 self-stretch md:self-auto justify-center">
                <span className="text-red-700 text-xs font-bold uppercase tracking-wider mb-1">
                  Status
                </span>
                <div className="text-lg font-bold text-red-600 tracking-tight">
                  Slot Cancelled
                </div>
                <span className="text-[10px] text-red-600 mt-0.5">Refund Processed</span>
              </div>
            )}
          </div>

          <div className="bg-[#eff4ff]/60 px-6 py-4 border-t border-[#d3e4fe] flex flex-wrap justify-between items-center gap-3 z-10 relative">
            <div className="flex gap-2 flex-wrap items-center">
              <span className="bg-[#d3e4fe] text-[#0b1c30] px-3 py-1 rounded-lg text-xs font-semibold border border-[#bccbb9]/40">
                {activeBooking.connector || 'CCS2 DC Fast'}
              </span>
              <span className="bg-[#d3e4fe] text-[#0b1c30] px-3 py-1 rounded-lg text-xs font-semibold border border-[#bccbb9]/40">
                {activeBooking.power || '60 kW'}
              </span>
              <span className="bg-emerald-100 text-[#004b1e] px-3 py-1 rounded-lg text-xs font-bold border border-emerald-200">
                ₹{activeBooking.ratePerKwh.toFixed(2)}/kWh
              </span>
            </div>

            {/* High-visibility highlighted View Details button */}
            <button
              onClick={() => setIsSessionModalOpen(true)}
              id="view-session-details-btn"
              className="bg-[#006e2f] hover:bg-[#005223] text-white font-semibold px-4 py-2.5 rounded-xl shadow-md hover:shadow-lg border border-[#004b1e]/30 flex items-center gap-2 transition-all duration-200 cursor-pointer text-xs sm:text-sm active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">
                receipt_long
              </span>
              <span>View Details</span>
              <span className="material-symbols-outlined text-[16px] -ml-0.5">
                arrow_forward
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 3. SUPPORTING SMART MOBILITY SECTION */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Smart Highway Trip Planner Quick Link */}
        <div
          onClick={onNavigateToTripPlanner}
          className="bg-gradient-to-br from-[#004b1e] to-[#006e2f] text-white rounded-3xl p-6 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between"
        >
          <div>
            <div className="flex justify-between items-start mb-3">
              <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center text-white">
                <span className="material-symbols-outlined text-[24px]">alt_route</span>
              </div>
              <span className="bg-white/20 text-white px-3 py-1 rounded-full text-xs font-medium">
                Delhi → Jaipur Expressway
              </span>
            </div>
            <h4 className="text-xl font-bold mb-1.5">Smart Highway Trip Planner</h4>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              Automated stops with real-time port probability along NH-48 corridors.
            </p>
          </div>
          <div className="flex items-center justify-between pt-4 border-t border-white/20 mt-6 text-xs font-semibold">
            <span>280 km • 2 stops planned</span>
            <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Plan Route <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </span>
          </div>
        </div>

        {/* Quick Driver Controls & Assistance Card */}
        <div className="bg-white rounded-3xl shadow-xs border border-[#d3e4fe] p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-lg font-bold text-[#0b1c30]">Smart Drive Mode</h4>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                ECO+ ACTIVE
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 bg-[#f8f9ff] rounded-xl border border-[#bccbb9]/30 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#006e2f] text-[18px]">battery_saver</span>
                  <div>
                    <div className="text-xs font-bold text-[#0b1c30]">Pre-Conditioning</div>
                    <div className="text-[10px] text-[#545f73]">Auto-warms battery</div>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-[#006e2f]">ON</span>
              </div>

              <div className="p-3 bg-[#f8f9ff] rounded-xl border border-[#bccbb9]/30 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#006e2f] text-[18px]">currency_rupee</span>
                  <div>
                    <div className="text-xs font-bold text-[#0b1c30]">Off-Peak Tariff</div>
                    <div className="text-[10px] text-[#545f73]">&lt; ₹18.00/kWh</div>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-[#006e2f]">ON</span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-xs">
            <div className="font-bold text-[#004b1e] flex items-center gap-1.5 mb-0.5">
              <span className="material-symbols-outlined text-[16px]">support_agent</span>
              24/7 EV Roadside Helpline
            </div>
            <p className="text-[11px] text-[#545f73]">
              Toll-free emergency charging & towing: <strong>1800-200-EVCONNECT</strong>
            </p>
          </div>
        </div>
      </section>

      {/* Upcoming Session Overlay Pop-up Modal */}
      <UpcomingSessionModal
        isOpen={isSessionModalOpen}
        onClose={() => setIsSessionModalOpen(false)}
        booking={activeBooking}
        onCancelSession={handleCancelSessionFromModal}
      />
    </main>
  );
};
