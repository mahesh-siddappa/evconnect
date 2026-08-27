import React, { useState } from 'react';
import { RECOMMENDED_STOPS } from '../data/mockData';
import { RecommendedStop, LanguageCode } from '../types';
import { api } from '../services/api';
import { t } from '../services/i18n';

interface TripPlannerPageProps {
  onBookStop: (stopName: string) => void;
  currentLang?: LanguageCode;
}

const INDIAN_CITIES = [
  'New Delhi, Delhi',
  'Gurugram, Haryana',
  'Noida, Uttar Pradesh',
  'Jaipur, Rajasthan',
  'Agra, Uttar Pradesh',
  'Chandigarh',
  'Mumbai, Maharashtra',
  'Pune, Maharashtra',
  'Bengaluru, Karnataka',
  'Hyderabad, Telangana',
  'Chennai, Tamil Nadu',
  'Kolkata, West Bengal',
  'Ahmedabad, Gujarat',
  'Surat, Gujarat',
  'Kochi, Kerala',
  'Goa',
  'Dehradun, Uttarakhand',
  'Indore, Madhya Pradesh',
  'Lucknow, Uttar Pradesh',
  'Nagpur, Maharashtra',
  'Varanasi, Uttar Pradesh',
  'Bhopal, Madhya Pradesh'
];

export const TripPlannerPage: React.FC<TripPlannerPageProps> = ({ onBookStop, currentLang = 'en' }) => {
  const [startLocation, setStartLocation] = useState('New Delhi, Delhi');
  const [destination, setDestination] = useState('Jaipur, Rajasthan');
  const [isCalculating, setIsCalculating] = useState(false);
  const [stopsList, setStopsList] = useState<RecommendedStop[]>(RECOMMENDED_STOPS);
  const [selectedStop, setSelectedStop] = useState<RecommendedStop | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showPreferences, setShowPreferences] = useState(false);
  const [minPower, setMinPower] = useState(150);
  const [preferRestrooms, setPreferRestrooms] = useState(true);

  // Autocomplete state
  const [isStartFocused, setIsStartFocused] = useState(false);
  const [isDestFocused, setIsDestFocused] = useState(false);

  const startSuggestions = INDIAN_CITIES.filter(c =>
    c.toLowerCase().includes(startLocation.toLowerCase()) && c.toLowerCase() !== startLocation.toLowerCase()
  );

  const destSuggestions = INDIAN_CITIES.filter(c =>
    c.toLowerCase().includes(destination.toLowerCase()) && c.toLowerCase() !== destination.toLowerCase()
  );

  const handleCalculate = async () => {
    setIsCalculating(true);
    try {
      const planRes = await api.tripPlanner.planTrip(startLocation, destination);
      if (planRes.stops && planRes.stops.length > 0) {
        setStopsList(planRes.stops);
      }
    } catch (err) {
      console.warn('Backend trip planner error:', err);
    } finally {
      setIsCalculating(false);
    }
  };

  const handleQuickSelectCorridor = (start: string, dest: string) => {
    setStartLocation(start);
    setDestination(dest);
    handleCalculate();
  };

  return (
    <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-6 md:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 relative">
      {/* Left Column: Route Input & Timeline */}
      <div className="lg:col-span-4 flex flex-col gap-6 h-full">
        {/* Route Input Card */}
        <div className="bg-white rounded-2xl shadow-xs p-6 border border-[#bccbb9]/30 relative z-20">
          <h2 className="text-2xl font-bold text-[#0b1c30] mb-4">
            {t('planRoute', currentLang)}
          </h2>

          {/* Quick Select Popular Corridors */}
          <div className="mb-4">
            <div className="text-[11px] font-bold text-[#545f73] uppercase tracking-wider mb-2">
              {t('popularRoutes', currentLang)}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleQuickSelectCorridor('New Delhi, Delhi', 'Jaipur, Rajasthan')}
                className="text-xs bg-[#eff4ff] hover:bg-[#dce9ff] text-[#006e2f] px-2.5 py-1 rounded-full font-medium transition-colors cursor-pointer border border-[#d3e4fe]"
              >
                {t('delhiToJaipur', currentLang)}
              </button>
              <button
                type="button"
                onClick={() => handleQuickSelectCorridor('Mumbai, Maharashtra', 'Pune, Maharashtra')}
                className="text-xs bg-[#eff4ff] hover:bg-[#dce9ff] text-[#006e2f] px-2.5 py-1 rounded-full font-medium transition-colors cursor-pointer border border-[#d3e4fe]"
              >
                {t('mumbaiToPune', currentLang)}
              </button>
              <button
                type="button"
                onClick={() => handleQuickSelectCorridor('Bengaluru, Karnataka', 'Chennai, Tamil Nadu')}
                className="text-xs bg-[#eff4ff] hover:bg-[#dce9ff] text-[#006e2f] px-2.5 py-1 rounded-full font-medium transition-colors cursor-pointer border border-[#d3e4fe]"
              >
                {t('bengaluruToChennai', currentLang)}
              </button>
            </div>
          </div>
          
          <div className="relative">
            {/* Connecting Timeline Bar */}
            <div className="absolute left-4 top-5 bottom-5 w-0.5 bg-[#bccbb9]/50"></div>

            {/* Start Location Input with Autocomplete */}
            <div className="flex items-center gap-3 mb-4 relative">
              <div className="w-8 h-8 rounded-full bg-[#eff4ff] flex items-center justify-center z-10 border-2 border-white shadow-xs shrink-0">
                <span className="material-symbols-outlined text-[#545f73] text-[16px]">my_location</span>
              </div>
              <div className="flex-grow relative">
                <label className="block text-xs font-bold text-[#545f73] uppercase mb-1">
                  {t('startLocation', currentLang)}
                </label>
                <input
                  type="text"
                  value={startLocation}
                  onChange={(e) => setStartLocation(e.target.value)}
                  onFocus={() => setIsStartFocused(true)}
                  onBlur={() => setTimeout(() => setIsStartFocused(false), 200)}
                  placeholder="e.g. New Delhi, Delhi"
                  className="w-full bg-[#eff4ff] border border-[#d3e4fe] rounded-xl text-sm font-medium text-[#0b1c30] focus:ring-2 focus:ring-[#006e2f] px-3 py-2 outline-hidden"
                />

                {/* Start Location Autocomplete Dropdown */}
                {isStartFocused && startSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-[#bccbb9]/30 z-50 max-h-48 overflow-y-auto">
                    {startSuggestions.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => {
                          setStartLocation(city);
                          setIsStartFocused(false);
                        }}
                        className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#0b1c30] hover:bg-[#eff4ff] flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <span className="material-symbols-outlined text-[14px] text-[#006e2f]">location_on</span>
                        <span>{city}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Destination Input with Autocomplete */}
            <div className="flex items-center gap-3 relative">
              <div className="w-8 h-8 rounded-full bg-[#006e2f] flex items-center justify-center z-10 border-2 border-white shadow-xs shrink-0">
                <span className="material-symbols-outlined text-white text-[16px]">location_on</span>
              </div>
              <div className="flex-grow relative">
                <label className="block text-xs font-bold text-[#545f73] uppercase mb-1">
                  {t('destination', currentLang)}
                </label>
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  onFocus={() => setIsDestFocused(true)}
                  onBlur={() => setTimeout(() => setIsDestFocused(false), 200)}
                  placeholder="e.g. Jaipur, Rajasthan"
                  className="w-full bg-[#eff4ff] border border-[#d3e4fe] rounded-xl text-sm font-medium text-[#0b1c30] focus:ring-2 focus:ring-[#006e2f] px-3 py-2 outline-hidden"
                />

                {/* Destination Autocomplete Dropdown */}
                {isDestFocused && destSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-[#bccbb9]/30 z-50 max-h-48 overflow-y-auto">
                    {destSuggestions.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => {
                          setDestination(city);
                          setIsDestFocused(false);
                        }}
                        className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#0b1c30] hover:bg-[#eff4ff] flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <span className="material-symbols-outlined text-[14px] text-[#006e2f]">flag</span>
                        <span>{city}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-5 flex gap-2">
            <button
              onClick={handleCalculate}
              id="calculate-route-btn"
              disabled={isCalculating}
              className="flex-1 bg-[#006e2f] text-white font-semibold text-sm py-3 rounded-full hover:bg-[#005223] transition-colors shadow-xs flex justify-center items-center gap-2 active:scale-98 disabled:opacity-75 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                {isCalculating ? 'autorenew' : 'route'}
              </span>
              {isCalculating ? t('optimizingStops', currentLang) : t('calculateRoute', currentLang)}
            </button>
            <button
              onClick={() => setShowPreferences(!showPreferences)}
              id="route-tune-preferences-btn"
              title="Routing Preferences"
              className={`px-4 py-3 rounded-full transition-colors flex items-center justify-center cursor-pointer ${
                showPreferences ? 'bg-[#006e2f] text-white' : 'bg-[#eff4ff] text-[#0b1c30] hover:bg-[#d3e4fe]'
              }`}
            >
              <span className="material-symbols-outlined">tune</span>
            </button>
          </div>

          {/* Preferences Drawer */}
          {showPreferences && (
            <div className="mt-4 p-3.5 bg-[#eff4ff] rounded-xl text-xs space-y-2 border border-[#d3e4fe] animate-in fade-in">
              <div className="font-bold text-[#0b1c30]">{t('routeSummary', currentLang)}</div>
              <div className="flex justify-between items-center">
                <span>{t('minPowerPreference', currentLang)}</span>
                <select
                  value={minPower}
                  onChange={(e) => setMinPower(Number(e.target.value))}
                  className="bg-white px-2 py-1 rounded-md border border-[#bccbb9]/40 text-xs font-semibold"
                >
                  <option value={50}>50 kW+</option>
                  <option value={150}>150 kW+ (Ultra Fast)</option>
                  <option value={250}>250 kW+ (High Speed)</option>
                </select>
              </div>
              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={preferRestrooms}
                  onChange={(e) => setPreferRestrooms(e.target.checked)}
                  className="rounded text-[#006e2f] focus:ring-[#006e2f]"
                />
                <span>{t('amenitiesPreference', currentLang)}</span>
              </label>
            </div>
          )}
        </div>

        {/* Trip Summary */}
        <div className="bg-emerald-50 rounded-2xl p-5 border border-[#006e2f]/20">
          <h3 className="text-xs font-bold text-[#006e2f] uppercase tracking-wider mb-3">
            {t('routeSummary', currentLang)} ({startLocation.split(',')[0]} ➔ {destination.split(',')[0]})
          </h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-3 bg-white rounded-xl shadow-xs border border-emerald-100">
              <span className="material-symbols-outlined text-[#006e2f] text-xl mb-1">directions_car</span>
              <div className="text-2xl font-bold text-[#0b1c30]">280</div>
              <div className="text-xs text-[#545f73]">{t('totalDistance', currentLang)} (km)</div>
            </div>
            <div className="text-center p-3 bg-white rounded-xl shadow-xs border border-emerald-100">
              <span className="material-symbols-outlined text-[#006e2f] text-xl mb-1">schedule</span>
              <div className="text-2xl font-bold text-[#0b1c30]">4h 45m</div>
              <div className="text-xs text-[#545f73]">{t('estimatedTime', currentLang)}</div>
            </div>
            <div className="text-center p-3 bg-white rounded-xl shadow-xs border border-emerald-100">
              <span className="material-symbols-outlined text-[#006e2f] text-xl mb-1">ev_station</span>
              <div className="text-2xl font-bold text-[#0b1c30]">{stopsList.length}</div>
              <div className="text-xs text-[#545f73]">{t('recommendedStops', currentLang)}</div>
            </div>
          </div>
        </div>

        {/* Recommended Stops Timeline */}
        <div className="bg-white rounded-2xl shadow-xs p-6 border border-[#bccbb9]/30 flex-grow overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-[#0b1c30]">{t('recommendedStops', currentLang)}</h3>
            <span className="text-xs text-[#006e2f] font-semibold bg-emerald-50 px-2.5 py-1 rounded-full">
              EVConnect AI Verified
            </span>
          </div>

          <div className="relative">
            {/* Timeline track */}
            <div className="absolute left-6 top-4 bottom-4 w-0.5 bg-[#bccbb9]/30"></div>

            {stopsList.map((stop, idx) => (
              <div
                key={stop.name + idx}
                onClick={() => {
                  setSelectedStop(stop);
                  onBookStop(stop.name);
                }}
                className="flex gap-4 mb-5 relative group cursor-pointer"
              >
                <div className="w-12 h-12 rounded-full bg-[#eff4ff] flex flex-col items-center justify-center z-10 border-4 border-white shadow-xs shrink-0 group-hover:border-[#006e2f]/20 transition-all">
                  <span className="material-symbols-outlined text-[#006e2f] text-[20px]">ev_station</span>
                </div>
                <div className="flex-grow bg-[#eff4ff] rounded-xl p-3.5 group-hover:bg-[#d3e4fe]/50 transition-all border border-transparent group-hover:border-[#bccbb9]/30">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="text-sm font-bold text-[#0b1c30] group-hover:text-[#006e2f]">
                      {stop.name}
                    </h4>
                    <span className="text-xs text-[#545f73] bg-white px-2 py-0.5 rounded-full font-medium shadow-xs">
                      Arrival: {stop.arrival}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mb-2 text-xs text-[#545f73]">
                    <span>{stop.distanceFromStart}</span>
                    <span className="w-1 h-1 rounded-full bg-[#545f73]"></span>
                    <span className="font-semibold text-[#006e2f]">{stop.chargeTime}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-[#006e2f] bg-emerald-100 px-2 py-0.5 rounded-md w-fit text-xs font-semibold">
                      <span className="material-symbols-outlined text-[14px]">bolt</span>
                      <span>{stop.availabilityProbability}% likely available</span>
                    </div>
                    <span className="text-xs font-bold text-[#006e2f] group-hover:underline">
                      {t('bookSlot', currentLang)} →
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Map Visualization */}
      <div className="lg:col-span-8 rounded-2xl overflow-hidden shadow-xs relative min-h-[550px] lg:h-auto border border-[#bccbb9]/30 group bg-[#eaf1ff] flex flex-col justify-between">
        {/* Simulated Map Graphic with SVG */}
        <div className="absolute inset-0 transition-transform duration-700 ease-out pointer-events-none" style={{ transform: `scale(${zoomLevel})` }}>
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#586377" strokeWidth="0.5" opacity="0.2" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid-pattern)" />
            
            <path
              d="M 120 120 Q 320 220 480 380 T 780 620"
              fill="none"
              stroke="#ffffff"
              strokeLinecap="round"
              strokeWidth="16"
              className="drop-shadow-xs"
            />
            <path
              d="M 120 120 Q 320 220 480 380 T 780 620"
              fill="none"
              stroke="#006e2f"
              strokeDasharray="12 10"
              strokeLinecap="round"
              strokeWidth="5"
            />
          </svg>
        </div>

        {/* Map Control Buttons */}
        <div className="absolute top-5 right-5 flex flex-col gap-2 z-20">
          <button
            onClick={() => setZoomLevel(prev => Math.min(prev + 0.15, 1.45))}
            className="w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center text-[#545f73] hover:text-[#006e2f] hover:scale-105 transition-all cursor-pointer"
            title="Zoom In"
          >
            <span className="material-symbols-outlined">add</span>
          </button>
          <button
            onClick={() => setZoomLevel(prev => Math.max(prev - 0.15, 0.85))}
            className="w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center text-[#545f73] hover:text-[#006e2f] hover:scale-105 transition-all cursor-pointer"
            title="Zoom Out"
          >
            <span className="material-symbols-outlined">remove</span>
          </button>
          <button
            onClick={() => setZoomLevel(1)}
            className="w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center text-[#545f73] hover:text-[#006e2f] hover:scale-105 transition-all cursor-pointer"
            title="Reset Map"
          >
            <span className="material-symbols-outlined">layers</span>
          </button>
        </div>

        {/* Map Markers */}
        <div className="absolute top-[18%] left-[16%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10">
          <div className="bg-white px-3.5 py-1.5 rounded-full shadow-md text-xs text-[#0b1c30] mb-2 font-bold flex items-center gap-1 border border-[#bccbb9]/30">
            <span className="w-2 h-2 rounded-full bg-[#006e2f]"></span>
            {startLocation} (Start)
          </div>
          <div className="w-7 h-7 rounded-full bg-[#545f73] flex items-center justify-center border-2 border-white shadow-md">
            <div className="w-2.5 h-2.5 rounded-full bg-white"></div>
          </div>
        </div>

        {/* Stop Pins */}
        {stopsList.slice(0, 2).map((stop, i) => (
          <div
            key={stop.name}
            onClick={() => {
              setSelectedStop(stop);
              onBookStop(stop.name);
            }}
            className={`absolute ${i === 0 ? 'top-[42%] left-[45%]' : 'top-[66%] left-[64%]'} -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10 cursor-pointer group/pin`}
          >
            <div className="opacity-0 group-hover/pin:opacity-100 transition-opacity bg-white px-3 py-1 rounded-full shadow-lg text-xs font-bold text-[#006e2f] mb-1.5 pointer-events-none whitespace-nowrap border border-[#bccbb9]/30">
              {stop.name} ({stop.chargeTime})
            </div>
            <div className="w-9 h-9 rounded-full bg-[#006e2f] flex items-center justify-center border-2 border-white shadow-lg group-hover/pin:scale-125 transition-transform text-white">
              <span className="material-symbols-outlined text-[18px] fill">ev_station</span>
            </div>
          </div>
        ))}

        {/* Destination Pin */}
        <div className="absolute top-[82%] left-[82%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10">
          <div className="w-8 h-8 rounded-full bg-[#006e2f] flex items-center justify-center border-2 border-white shadow-md">
            <span className="material-symbols-outlined text-white text-[16px]">location_on</span>
          </div>
          <div className="bg-white px-3.5 py-1.5 rounded-full shadow-md text-xs text-[#0b1c30] mt-2 font-bold flex items-center gap-1 border border-[#bccbb9]/30">
            <span className="w-2 h-2 rounded-full bg-[#006e2f]"></span>
            {destination} ({t('destination', currentLang)})
          </div>
        </div>

        {/* Bottom Legend */}
        <div className="relative z-10 p-5 mt-auto flex justify-center pointer-events-none">
          <div className="bg-white/95 backdrop-blur-md px-5 py-2.5 rounded-full shadow-md text-xs font-semibold text-[#545f73] border border-[#bccbb9]/30 flex items-center gap-6 pointer-events-auto">
            <span className="flex items-center gap-2 text-[#0b1c30]">
              <span className="w-3 h-3 rounded-full bg-[#006e2f]"></span>
              EVConnect DC Fast Chargers
            </span>
            <span className="flex items-center gap-2 text-[#0b1c30]">
              <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
              {t('allIndiaStations', currentLang)}
            </span>
          </div>
        </div>
      </div>
    </main>
  );
};
