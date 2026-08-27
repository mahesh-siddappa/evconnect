import React, { useState } from 'react';
import { NavigationTab, ChargingStation, LanguageCode } from '../types';
import { LANGUAGES, t } from '../services/i18n';

interface TopNavbarProps {
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  stations: ChargingStation[];
  onSelectStation?: (station: ChargingStation) => void;
  unreadCount?: number;
  openAddStationModal: () => void;
  currentLang?: LanguageCode;
  onLanguageChange?: (lang: LanguageCode) => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  activeTab,
  setActiveTab,
  stations,
  onSelectStation,
  unreadCount = 2,
  openAddStationModal,
  currentLang = 'en',
  onLanguageChange
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const filteredStations = stations.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <nav className="bg-white/95 backdrop-blur-md sticky top-0 z-50 border-b border-[#bccbb9]/20 shadow-xs transition-all">
      <div className="flex justify-between items-center w-full px-4 sm:px-6 md:px-10 max-w-7xl mx-auto h-20">
        {/* Brand Logo */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2 text-left group focus:outline-none"
            id="brand-logo-btn"
          >
            <div className="w-9 h-9 rounded-xl bg-[#006e2f] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined fill text-xl">ev_station</span>
            </div>
            <span className="text-2xl font-bold tracking-tight text-[#006e2f]">VoltFlow</span>
          </button>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-7 ml-4">
            <button
              onClick={() => setActiveTab('dashboard')}
              id="nav-dashboard-link"
              className={`text-sm font-semibold transition-all py-2 border-b-2 ${
                activeTab === 'dashboard'
                  ? 'text-[#006e2f] border-[#006e2f]'
                  : 'text-[#545f73] border-transparent hover:text-[#006e2f]'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('map')}
              id="nav-map-link"
              className={`text-sm font-semibold transition-all py-2 border-b-2 ${
                activeTab === 'map'
                  ? 'text-[#006e2f] border-[#006e2f]'
                  : 'text-[#545f73] border-transparent hover:text-[#006e2f]'
              }`}
            >
              Map
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              id="nav-bookings-link"
              className={`text-sm font-semibold transition-all py-2 border-b-2 ${
                activeTab === 'bookings'
                  ? 'text-[#006e2f] border-[#006e2f]'
                  : 'text-[#545f73] border-transparent hover:text-[#006e2f]'
              }`}
            >
              Bookings
            </button>
            <button
              onClick={() => setActiveTab('trip-planner')}
              id="nav-trip-planner-link"
              className={`text-sm font-semibold transition-all py-2 border-b-2 ${
                activeTab === 'trip-planner'
                  ? 'text-[#006e2f] border-[#006e2f]'
                  : 'text-[#545f73] border-transparent hover:text-[#006e2f]'
              }`}
            >
              Trip Planner
            </button>
            <button
              onClick={() => setActiveTab('admin')}
              id="nav-admin-link"
              className={`text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full transition-all flex items-center gap-1 ${
                activeTab === 'admin'
                  ? 'bg-[#006e2f] text-white shadow-xs'
                  : 'bg-[#d5e0f8] text-[#545f73] hover:bg-[#006e2f]/10 hover:text-[#006e2f]'
              }`}
            >
              <span className="material-symbols-outlined text-[14px]">admin_panel_settings</span>
              Owner Portal
            </button>
          </div>
        </div>

        {/* Actions (Search, Notifs, Add Station, Avatar) */}
        <div className="flex items-center gap-3">
          {/* Search Bar with auto dropdown */}
          <div className="relative hidden lg:block">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#545f73] text-[18px]">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                onFocus={() => setIsSearchOpen(true)}
                placeholder="Search stations, cities..."
                className="pl-9 pr-4 py-2 bg-[#eff4ff] border border-[#bccbb9]/40 rounded-full text-sm text-[#0b1c30] placeholder-[#545f73]/70 focus:border-[#006e2f] focus:ring-2 focus:ring-[#006e2f]/20 outline-hidden transition-all w-60"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setIsSearchOpen(false);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#545f73] hover:text-[#0b1c30]"
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              )}
            </div>

            {/* Autocomplete Dropdown */}
            {isSearchOpen && searchQuery && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsSearchOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-[#bccbb9]/30 py-2 z-50 max-h-80 overflow-y-auto">
                  <div className="px-4 py-1.5 text-xs font-bold text-[#545f73] uppercase tracking-wider">
                    Stations & Locations
                  </div>
                  {filteredStations.length > 0 ? (
                    filteredStations.map((station) => (
                      <button
                        key={station.id}
                        onClick={() => {
                          onSelectStation?.(station);
                          setActiveTab('bookings');
                          setIsSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-[#eff4ff] flex items-center justify-between transition-colors group"
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#0b1c30] group-hover:text-[#006e2f]">
                            {station.name}
                          </div>
                          <div className="text-xs text-[#545f73] truncate max-w-[180px]">
                            {station.address}
                          </div>
                        </div>
                        <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                          station.status === 'available'
                            ? 'bg-emerald-100 text-[#006e2f]'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {station.status === 'available' ? `${station.openPorts} open` : 'Busy'}
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-4 text-sm text-[#545f73] text-center">
                      No matching stations found for "{searchQuery}"
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Notifications Popover */}
          <div className="relative">
            <button
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              id="notifications-btn"
              className="p-2 text-[#545f73] hover:text-[#006e2f] hover:bg-[#eff4ff] rounded-full transition-colors relative"
              aria-label="Notifications"
            >
              <span className="material-symbols-outlined text-[22px]">notifications</span>
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white"></span>
              )}
            </button>

            {isNotificationsOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsNotificationsOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-[#bccbb9]/30 py-3 z-50">
                  <div className="px-4 pb-2 border-b border-[#bccbb9]/20 flex justify-between items-center">
                    <span className="font-semibold text-sm text-[#0b1c30]">Notifications</span>
                    <span className="text-xs text-[#006e2f] font-medium bg-[#eff4ff] px-2 py-0.5 rounded-full">
                      2 New
                    </span>
                  </div>
                  <div className="py-1 divide-y divide-gray-100">
                    <div className="px-4 py-3 hover:bg-[#eff4ff]/60 transition-colors cursor-pointer">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#006e2f]">
                        <span className="material-symbols-outlined text-[16px]">bolt</span>
                        Charging Session in 1h 45m
                      </div>
                      <p className="text-xs text-[#545f73] mt-1">
                        Downtown Metro Hub slot reserved for 2:30 PM.
                      </p>
                    </div>
                    <div className="px-4 py-3 hover:bg-[#eff4ff]/60 transition-colors cursor-pointer">
                      <div className="flex items-center gap-2 text-xs font-semibold text-blue-600">
                        <span className="material-symbols-outlined text-[16px]">battery_charging_full</span>
                        Battery Reached 62%
                      </div>
                      <p className="text-xs text-[#545f73] mt-1">
                        Range estimated at 284 km. Ready for your next journey.
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Language Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsLangOpen(!isLangOpen)}
              id="language-selector-btn"
              className="px-3 py-1.5 text-xs font-bold text-[#0b1c30] bg-[#eff4ff] hover:bg-[#dce9ff] border border-[#d3e4fe] rounded-full transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Select Language / भाषा चुनें"
            >
              <span className="material-symbols-outlined text-[16px] text-[#006e2f]">translate</span>
              <span>{LANGUAGES.find(l => l.code === currentLang)?.nativeName || 'English'}</span>
              <span className="material-symbols-outlined text-[14px]">arrow_drop_down</span>
            </button>

            {isLangOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsLangOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#bccbb9]/30 py-2 z-50 max-h-80 overflow-y-auto">
                  <div className="px-3 py-1 text-[11px] font-bold text-[#545f73] uppercase tracking-wider border-b border-gray-100">
                    Indian Languages (भारतीय भाषाएं)
                  </div>
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => {
                        onLanguageChange?.(l.code);
                        setIsLangOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between hover:bg-[#eff4ff] transition-colors cursor-pointer ${
                        currentLang === l.code ? 'font-bold text-[#006e2f] bg-[#eff4ff]/60' : 'text-[#0b1c30]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span>{l.flag}</span>
                        <span>{l.nativeName}</span>
                      </div>
                      <span className="text-[10px] text-[#545f73] uppercase">{l.name}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Quick Settings */}
          <button
            onClick={() => setActiveTab(activeTab === 'admin' ? 'dashboard' : 'admin')}
            id="settings-nav-btn"
            title="Toggle Admin / Driver View"
            className="p-2 text-[#545f73] hover:text-[#006e2f] hover:bg-[#eff4ff] rounded-full transition-colors hidden sm:flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[22px]">settings</span>
          </button>

          {/* Add Station Button */}
          <button
            onClick={openAddStationModal}
            id="add-station-main-btn"
            className="bg-[#006e2f] text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-[#22c55e] transition-colors shadow-xs hidden md:flex items-center gap-1.5 active:scale-95"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            Add Station
          </button>

          {/* User Profile Avatar */}
          <div className="relative ml-1">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              id="user-profile-menu-btn"
              className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#d3e4fe] hover:border-[#006e2f] transition-all cursor-pointer focus:ring-2 focus:ring-[#006e2f]/40"
            >
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuACBccRTXNEkmTz1qqqeynn1TXfHe14rGYSaFryeZjhkqgL8sqq5d0pg05jOLKTsKfqhl83y8jwCUR7_DJN5Bg2FxC03CK0HStEQEcCfMPuEKMxAiwCgICifGvJbRX63X3-795clJPGtNuDJBymZyoM1mOmCFDpE72Vpm907K3SgP0WCCfbK-wgaB2GN_hRQd8Crc-1XFwocDgf6XdsvcZD7IsaASrviexhQKSQCWMcLGPU6BrudTcd"
                alt="Alex Mercer"
                className="w-full h-full object-cover"
              />
            </button>

            {isUserMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsUserMenuOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#bccbb9]/30 py-2 z-50">
                  <div className="px-4 py-3 border-b border-[#bccbb9]/20">
                    <div className="font-bold text-sm text-[#0b1c30]">Alex Mercer</div>
                    <div className="text-xs text-[#545f73]">Tesla Model 3 • alex.m@evconnect.io</div>
                  </div>
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setActiveTab('dashboard');
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-[#545f73] hover:bg-[#eff4ff] hover:text-[#006e2f] flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-[18px]">dashboard</span>
                      Driver Dashboard
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab('admin');
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-[#545f73] hover:bg-[#eff4ff] hover:text-[#006e2f] flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
                      Station Owner Portal
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab('trip-planner');
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-[#545f73] hover:bg-[#eff4ff] hover:text-[#006e2f] flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-[18px]">route</span>
                      Trip Planner
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            id="mobile-nav-toggle"
            className="md:hidden p-2 text-[#545f73] hover:text-[#006e2f]"
          >
            <span className="material-symbols-outlined">
              {isMobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-[#bccbb9]/20 bg-white px-4 py-4 space-y-2 shadow-lg">
          <button
            onClick={() => {
              setActiveTab('dashboard');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full text-left px-4 py-2.5 rounded-xl font-medium text-sm flex items-center gap-3 ${
              activeTab === 'dashboard' ? 'bg-[#eff4ff] text-[#006e2f] font-bold' : 'text-[#545f73]'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">dashboard</span>
            Dashboard
          </button>
          <button
            onClick={() => {
              setActiveTab('map');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full text-left px-4 py-2.5 rounded-xl font-medium text-sm flex items-center gap-3 ${
              activeTab === 'map' ? 'bg-[#eff4ff] text-[#006e2f] font-bold' : 'text-[#545f73]'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">map</span>
            Map
          </button>
          <button
            onClick={() => {
              setActiveTab('bookings');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full text-left px-4 py-2.5 rounded-xl font-medium text-sm flex items-center gap-3 ${
              activeTab === 'bookings' ? 'bg-[#eff4ff] text-[#006e2f] font-bold' : 'text-[#545f73]'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">calendar_today</span>
            Bookings
          </button>
          <button
            onClick={() => {
              setActiveTab('trip-planner');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full text-left px-4 py-2.5 rounded-xl font-medium text-sm flex items-center gap-3 ${
              activeTab === 'trip-planner' ? 'bg-[#eff4ff] text-[#006e2f] font-bold' : 'text-[#545f73]'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">route</span>
            Trip Planner
          </button>
          <button
            onClick={() => {
              setActiveTab('admin');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full text-left px-4 py-2.5 rounded-xl font-medium text-sm flex items-center gap-3 ${
              activeTab === 'admin' ? 'bg-[#006e2f] text-white font-bold' : 'bg-[#eff4ff] text-[#545f73]'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">admin_panel_settings</span>
            Station Owner Portal
          </button>
          <button
            onClick={() => {
              openAddStationModal();
              setIsMobileMenuOpen(false);
            }}
            className="w-full mt-2 bg-[#006e2f] text-white py-2.5 rounded-xl font-medium text-sm flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Add Station
          </button>
        </div>
      )}
    </nav>
  );
};
