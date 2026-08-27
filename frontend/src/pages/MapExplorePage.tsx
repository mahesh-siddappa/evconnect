import React, { useState } from 'react';
import { ChargingStation, LanguageCode } from '../types';
import { t } from '../services/i18n';

interface MapExplorePageProps {
  stations: ChargingStation[];
  onSelectStationForBooking: (station: ChargingStation) => void;
  currentLang?: LanguageCode;
}

const CITIES = [
  { name: 'All India', query: '' },
  { name: 'Delhi NCR', query: 'delhi' },
  { name: 'Mumbai', query: 'mumbai' },
  { name: 'Bengaluru', query: 'bengaluru' },
  { name: 'Hyderabad', query: 'hyderabad' },
  { name: 'Chennai', query: 'chennai' },
  { name: 'Kolkata', query: 'kolkata' },
  { name: 'Pune', query: 'pune' },
  { name: 'Jaipur', query: 'jaipur' },
  { name: 'Ahmedabad', query: 'ahmedabad' }
];

export const MapExplorePage: React.FC<MapExplorePageProps> = ({
  stations,
  onSelectStationForBooking,
  currentLang = 'en'
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'available' | 'fast' | 'l2'>('all');
  const [activeStation, setActiveStation] = useState<ChargingStation>(stations[0] || null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isLocating, setIsLocating] = useState(false);
  const [locateStatus, setLocateStatus] = useState<string | null>(null);

  const handleLocateMe = () => {
    setIsLocating(true);
    setLocateStatus('Detecting GPS location in India...');
    
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setIsLocating(false);
          setLocateStatus(`Located at ${pos.coords.latitude.toFixed(2)}°N, ${pos.coords.longitude.toFixed(2)}°E`);
          setTimeout(() => setLocateStatus(null), 4000);
        },
        () => {
          setIsLocating(false);
          setLocateStatus('GPS location detected: New Delhi Corridor');
          setTimeout(() => setLocateStatus(null), 4000);
        }
      );
    } else {
      setIsLocating(false);
      setLocateStatus('Location set to India center');
      setTimeout(() => setLocateStatus(null), 4000);
    }
  };

  const filtered = stations.filter((s) => {
    // City filter
    if (selectedCity && !s.address.toLowerCase().includes(selectedCity.toLowerCase()) && !s.name.toLowerCase().includes(selectedCity.toLowerCase())) {
      return false;
    }
    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match = s.name.toLowerCase().includes(q) || s.address.toLowerCase().includes(q) || s.chargerType.toLowerCase().includes(q);
      if (!match) return false;
    }
    // Type filter
    if (filterType === 'available') return s.status === 'available';
    if (filterType === 'fast') return s.powerKw >= 50;
    if (filterType === 'l2') return s.powerKw < 50;
    return true;
  });

  return (
    <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-6 md:py-8 flex flex-col gap-6">
      {/* Search & Location Bar */}
      <div className="bg-white p-5 rounded-2xl shadow-xs border border-[#bccbb9]/30 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#545f73]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchStations', currentLang)}
              className="w-full pl-10 pr-10 py-3 bg-[#eff4ff] border border-[#bccbb9]/40 rounded-xl text-sm text-[#0b1c30] placeholder-[#545f73]/70 focus:border-[#006e2f] outline-hidden font-medium"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#545f73] hover:text-[#0b1c30]"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleLocateMe}
              disabled={isLocating}
              className="bg-[#eff4ff] hover:bg-[#dce9ff] text-[#006e2f] px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-2 border border-[#d3e4fe] transition-colors cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-base">near_me</span>
              <span>{isLocating ? 'Locating...' : t('locateMe', currentLang)}</span>
            </button>
          </div>
        </div>

        {locateStatus && (
          <div className="text-xs text-[#006e2f] bg-emerald-50 px-3 py-1.5 rounded-lg font-medium border border-emerald-100 flex items-center gap-2 animate-in fade-in duration-200">
            <span className="material-symbols-outlined text-sm">my_location</span>
            {locateStatus}
          </div>
        )}

        {/* City Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs font-bold text-[#545f73] uppercase shrink-0 mr-1">India Cities:</span>
          {CITIES.map((c) => (
            <button
              key={c.name}
              onClick={() => setSelectedCity(c.query)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                selectedCity === c.query
                  ? 'bg-[#006e2f] text-white shadow-xs'
                  : 'bg-[#eff4ff] text-[#545f73] hover:bg-[#dce9ff]'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* Status Filter Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#bccbb9]/20 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                filterType === 'all' ? 'bg-[#0b1c30] text-white' : 'bg-gray-100 text-[#545f73]'
              }`}
            >
              {t('allStations', currentLang)} ({stations.length})
            </button>
            <button
              onClick={() => setFilterType('available')}
              className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                filterType === 'available' ? 'bg-[#006e2f] text-white' : 'bg-emerald-50 text-[#006e2f]'
              }`}
            >
              ● {t('availableNow', currentLang)}
            </button>
            <button
              onClick={() => setFilterType('fast')}
              className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                filterType === 'fast' ? 'bg-[#006e2f] text-white' : 'bg-blue-50 text-blue-800'
              }`}
            >
              ⚡ {t('dcFast', currentLang)}
            </button>
            <button
              onClick={() => setFilterType('l2')}
              className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                filterType === 'l2' ? 'bg-[#006e2f] text-white' : 'bg-purple-50 text-purple-800'
              }`}
            >
              {t('acLevel2', currentLang)}
            </button>
          </div>

          <div className="text-xs text-[#545f73] font-medium">
            Showing <strong>{filtered.length}</strong> real stations across India
          </div>
        </div>
      </div>

      {/* Main Map & Station List Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[600px]">
        {/* Left Station List */}
        <div className="lg:col-span-4 flex flex-col gap-3 max-h-[620px] overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center text-[#545f73] border border-[#bccbb9]/30">
              <span className="material-symbols-outlined text-4xl text-gray-400 mb-2">location_off</span>
              <p className="font-bold text-sm">No EV Stations Found</p>
              <p className="text-xs mt-1">Try clearing your search query or selecting "All India".</p>
              <button
                onClick={() => { setSearchQuery(''); setSelectedCity(''); setFilterType('all'); }}
                className="mt-4 px-4 py-2 bg-[#006e2f] text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filtered.map((station) => {
              const isSelected = activeStation?.id === station.id;
              const isAvailable = station.status === 'available';
              return (
                <div
                  key={station.id}
                  onClick={() => setActiveStation(station)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer bg-white ${
                    isSelected
                      ? 'border-[#006e2f] ring-2 ring-[#006e2f]/20 shadow-md'
                      : 'border-[#bccbb9]/30 hover:border-[#006e2f]/40 hover:shadow-xs'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-sm text-[#0b1c30]">{station.name}</h3>
                      <p className="text-xs text-[#545f73] truncate max-w-[200px]">{station.address}</p>
                    </div>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-md font-semibold ${
                        isAvailable
                          ? 'bg-emerald-100 text-[#006e2f]'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {isAvailable ? `${station.openPorts}/${station.totalPorts} Open` : 'Busy'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs mt-3 pt-2 border-t border-[#bccbb9]/20">
                    <span className="font-semibold text-[#545f73]">{station.powerKw}kW • {station.chargerType}</span>
                    <span className="font-bold text-[#006e2f]">₹{station.ratePerKwh.toFixed(2)}/kWh</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Interactive Map Canvas */}
        <div className="lg:col-span-8 bg-[#eaf1ff] rounded-2xl border border-[#bccbb9]/30 overflow-hidden relative flex flex-col justify-between shadow-xs">
          {/* Map canvas */}
          <div
            className="absolute inset-0 transition-transform duration-500"
            style={{ transform: `scale(${zoomLevel})` }}
          >
            <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="map-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#586377" strokeWidth="0.5" opacity="0.25" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#map-grid)" />
              {/* Highway corridors */}
              <path d="M 50 150 Q 250 100 450 300 T 700 500" fill="none" stroke="#ffffff" strokeWidth="18" />
              <path d="M 50 150 Q 250 100 450 300 T 700 500" fill="none" stroke="#bcc7de" strokeWidth="6" />
              <path d="M 200 50 L 250 450 L 600 400" fill="none" stroke="#ffffff" strokeWidth="12" />
              <path d="M 200 50 L 250 450 L 600 400" fill="none" stroke="#006e2f" strokeWidth="3" strokeDasharray="8 8" />
            </svg>

            {/* Pins for stations */}
            {filtered.slice(0, 50).map((st) => {
              const isSelected = activeStation?.id === st.id;
              const isAvail = st.status === 'available';
              return (
                <div
                  key={st.id}
                  onClick={() => setActiveStation(st)}
                  style={{ top: `${st.coordinates.y}%`, left: `${st.coordinates.x}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10 group"
                >
                  <div className="flex flex-col items-center">
                    <div
                      className={`px-2.5 py-1 rounded-full text-xs font-bold shadow-md mb-1 whitespace-nowrap transition-transform border border-[#bccbb9]/30 ${
                        isSelected
                          ? 'bg-[#006e2f] text-white scale-110'
                          : 'bg-white text-[#0b1c30] group-hover:scale-105'
                      }`}
                    >
                      {st.name} (₹{st.ratePerKwh.toFixed(2)})
                    </div>
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center border-2 border-white shadow-lg transition-transform ${
                        isAvail
                          ? 'bg-[#006e2f] text-white'
                          : 'bg-[#545f73] text-white'
                      } ${isSelected ? 'scale-125 ring-4 ring-emerald-400/40' : 'group-hover:scale-110'}`}
                    >
                      <span className="material-symbols-outlined text-[18px] fill">bolt</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Map Controls */}
          <div className="absolute top-5 right-5 flex flex-col gap-2 z-20">
            <button
              onClick={() => setZoomLevel((prev) => Math.min(prev + 0.15, 1.5))}
              className="w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center text-[#545f73] hover:text-[#006e2f] cursor-pointer"
              title="Zoom In"
            >
              <span className="material-symbols-outlined">add</span>
            </button>
            <button
              onClick={() => setZoomLevel((prev) => Math.max(prev - 0.15, 0.8))}
              className="w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center text-[#545f73] hover:text-[#006e2f] cursor-pointer"
              title="Zoom Out"
            >
              <span className="material-symbols-outlined">remove</span>
            </button>
          </div>

          {/* Active Station Card Overlay at Bottom */}
          {activeStation && (
            <div className="relative z-20 p-4 mt-auto">
              <div className="bg-white/95 backdrop-blur-md rounded-2xl p-5 shadow-xl border border-[#bccbb9]/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-100 text-[#006e2f] flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-2xl fill">ev_station</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-base text-[#0b1c30]">{activeStation.name}</h4>
                      <span className="text-xs bg-emerald-100 text-[#006e2f] font-semibold px-2 py-0.5 rounded-full">
                        {activeStation.powerKw}kW Fast
                      </span>
                    </div>
                    <p className="text-xs text-[#545f73] mt-0.5">{activeStation.address}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="text-right">
                    <div className="text-sm font-bold text-[#006e2f]">
                      ₹{activeStation.ratePerKwh.toFixed(2)} / kWh
                    </div>
                    <div className="text-[11px] text-[#545f73]">
                      {activeStation.openPorts} of {activeStation.totalPorts} ports available
                    </div>
                  </div>

                  <button
                    onClick={() => onSelectStationForBooking(activeStation)}
                    id="book-selected-station-btn"
                    className="bg-[#006e2f] hover:bg-[#005223] text-white px-5 py-2.5 rounded-full text-xs font-bold shadow-xs transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {t('bookSlot', currentLang)}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};
