import React, { useState } from 'react';
import { NavigationTab, ChargingStation, AuthUser, LanguageCode } from '../types';
import { LANGUAGES, t } from '../services/i18n';

interface SidebarNavigationProps {
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  isCollapsed: boolean;
  setIsCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  stations: ChargingStation[];
  onSelectStation?: (station: ChargingStation) => void;
  unreadCount?: number;
  openAddStationModal?: () => void;
  currentUser?: AuthUser;
  onOpenAuth?: () => void;
  currentLang?: LanguageCode;
  onLanguageChange?: (lang: LanguageCode) => void;
}

export const SidebarNavigation: React.FC<SidebarNavigationProps> = ({
  activeTab,
  setActiveTab,
  isCollapsed,
  setIsCollapsed,
  stations,
  onSelectStation,
  unreadCount = 2,
  currentUser,
  onOpenAuth,
  currentLang = 'en',
  onLanguageChange
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);

  const filteredStations = stations.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const navItems: { id: NavigationTab; label: string; icon: string; badge?: string }[] = [
    { id: 'dashboard', label: t('dashboard', currentLang), icon: 'dashboard' },
    { id: 'map', label: t('map', currentLang), icon: 'map' },
    { id: 'trip-planner', label: t('tripPlanner', currentLang), icon: 'alt_route' },
    { id: 'bookings', label: t('bookings', currentLang), icon: 'calendar_month' },
    { id: 'auth', label: currentUser?.isLoggedIn ? 'Account / Switch' : 'Sign In / Register', icon: 'account_circle' }
  ];

  return (
    <>
      {/* Mobile Top Bar (Visible only on screens below md) */}
      <div className="md:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#bccbb9]/20 px-4 py-3 flex items-center justify-between shadow-xs">
        <button
          onClick={() => setIsMobileDrawerOpen(true)}
          className="w-10 h-10 rounded-xl bg-[#eff4ff] flex items-center justify-center text-[#0b1c30] hover:bg-[#dce9ff]"
          id="mobile-drawer-toggle"
          aria-label="Open Navigation"
        >
          <span className="material-symbols-outlined text-[24px]">menu</span>
        </button>

        <div
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-2 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-[#006e2f] flex items-center justify-center text-white shadow-xs">
            <span className="material-symbols-outlined text-lg">bolt</span>
          </div>
          <span className="text-xl font-bold tracking-tight text-[#006e2f]">EVConnect</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsNotificationsOpen(true)}
            className="w-10 h-10 rounded-xl bg-[#eff4ff] flex items-center justify-center text-[#545f73] relative"
            id="mobile-notifications-btn"
          >
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-[#006e2f] ring-2 ring-white"></span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Backdrop & Drawer */}
      {isMobileDrawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileDrawerOpen(false)}
          />
          <div className="relative w-72 bg-white h-full shadow-2xl flex flex-col justify-between p-5 z-10 border-r border-[#bccbb9]/30">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-[#bccbb9]/20 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#006e2f] flex items-center justify-center text-white shadow-xs">
                    <span className="material-symbols-outlined text-xl">bolt</span>
                  </div>
                  <div>
                    <span className="text-xl font-bold text-[#006e2f] block leading-tight">EVConnect</span>
                    <span className="text-[11px] text-[#545f73]">India EV Network</span>
                  </div>
                </div>
                <button
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="w-8 h-8 rounded-lg bg-[#eff4ff] flex items-center justify-center text-[#545f73]"
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              </div>

              {/* Nav Items in Strict 1-2-3-4 Sequence */}
              <nav className="space-y-1.5">
                {navItems.map(item => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setIsMobileDrawerOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-semibold text-sm transition-all ${
                        isActive
                          ? 'bg-[#006e2f] text-white shadow-xs'
                          : 'text-[#545f73] hover:bg-[#eff4ff] hover:text-[#006e2f]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                            isActive ? 'bg-white/20 text-white' : 'bg-[#dce9ff] text-[#006e2f]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Actions - User Profile */}
            <div className="pt-4 border-t border-[#bccbb9]/20 space-y-2">
              <button
                onClick={() => {
                  if (onOpenAuth) onOpenAuth();
                  else setActiveTab('auth');
                  setIsMobileDrawerOpen(false);
                }}
                className="w-full flex items-center justify-between p-2.5 bg-[#f8f9ff] hover:bg-[#eff4ff] rounded-xl border border-[#bccbb9]/20 transition-colors text-left"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={currentUser?.avatarUrl || "https://lh3.googleusercontent.com/aida-public/AB6AXuASxdTDeFKMN-BUGAfqprcBJeBeNy5y3yuwrRAraM2DyREp-iWPQvDa_XLTilDvzKqcX_cx1dHLgfk7FVXxJ-ayae_u38WtpMbM_QYgN095FgS2xTpZG7le_-XhtlFsYRg8NPQsX3otYKs9Ulp4y9ltaD9eB4LGRUTR5pbDkSDg9Iwq_sjOazyBrrrySm3LL91fpI18HhOeXBggFuEeWy1uVM5gOapkmFZUbtcEO6A3oLcwFKnjITbA"}
                    alt={currentUser?.name || "User"}
                    className="w-8 h-8 rounded-full object-cover ring-1 ring-[#006e2f]/30"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-[#0b1c30] truncate">
                      {currentUser?.name || "Rahul Sharma"}
                    </div>
                    <div className="text-[11px] text-[#006e2f] font-semibold truncate flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#006e2f]"></span>
                      {currentUser?.role === 'owner'
                        ? (currentUser?.companyName || 'Station Owner Pro')
                        : (currentUser?.vehicleModel || 'Nexon EV Max (62%)')}
                    </div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[#545f73] text-[18px]">sync_alt</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop / Tablet Collapsible Sidebar */}
      <aside
        id="app-collapsible-sidebar"
        className={`hidden md:flex flex-col justify-between fixed top-0 left-0 bottom-0 z-40 bg-white border-r border-[#bccbb9]/30 transition-all duration-300 ease-in-out shadow-xs select-none ${
          isCollapsed ? 'w-20 px-3 py-5' : 'w-64 px-5 py-5'
        }`}
      >
        {/* Top Section */}
        <div className="flex flex-col gap-6">
          {/* Brand & Collapse Toggle */}
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} transition-all`}>
            {!isCollapsed ? (
              <button
                onClick={() => setActiveTab('dashboard')}
                className="flex items-center gap-2.5 group text-left focus:outline-hidden"
                id="sidebar-brand-btn"
              >
                <div className="w-9 h-9 rounded-xl bg-[#006e2f] flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform shrink-0">
                  <span className="material-symbols-outlined text-[22px]">bolt</span>
                </div>
                <div>
                  <span className="text-xl font-bold tracking-tight text-[#006e2f] block leading-tight">
                    EVConnect
                  </span>
                  <span className="text-[11px] text-[#545f73] tracking-wide font-medium">
                    India EV Network
                  </span>
                </div>
              </button>
            ) : (
              <button
                onClick={() => setActiveTab('dashboard')}
                className="w-10 h-10 rounded-xl bg-[#006e2f] flex items-center justify-center text-white shadow-xs hover:scale-105 transition-transform"
                title="EVConnect Dashboard"
              >
                <span className="material-symbols-outlined text-[22px]">bolt</span>
              </button>
            )}

            {/* Toggle Collapse Button */}
            <button
              onClick={() => setIsCollapsed(prev => !prev)}
              id="sidebar-collapse-toggle-btn"
              title={isCollapsed ? 'Expand Navigation Sidebar' : 'Collapse Navigation Sidebar'}
              className={`p-1.5 rounded-lg text-[#545f73] hover:text-[#006e2f] hover:bg-[#eff4ff] transition-colors ${
                isCollapsed ? 'mt-4' : ''
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">
                {isCollapsed ? 'chevron_right' : 'chevron_left'}
              </span>
            </button>
          </div>

          {/* Search Trigger */}
          <div className="relative">
            {!isCollapsed ? (
              <div className="relative">
                <span className="absolute left-3 top-2.5 material-symbols-outlined text-[18px] text-[#545f73]">
                  search
                </span>
                <input
                  type="text"
                  placeholder="Search stations, cities..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchOpen(true)}
                  className="w-full pl-9 pr-3 py-2 bg-[#eff4ff] rounded-xl text-xs font-medium text-[#0b1c30] placeholder-[#545f73] border border-transparent focus:border-[#006e2f] focus:bg-white transition-all outline-hidden"
                />
              </div>
            ) : (
              <button
                onClick={() => setIsSearchOpen(true)}
                className="w-full h-10 rounded-xl bg-[#eff4ff] flex items-center justify-center text-[#545f73] hover:text-[#006e2f] hover:bg-[#dce9ff] transition-colors"
                title="Search Stations"
              >
                <span className="material-symbols-outlined text-[20px]">search</span>
              </button>
            )}

            {/* Quick Search Dropdown */}
            {isSearchOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setIsSearchOpen(false)}
                />
                <div className="absolute left-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl border border-[#bccbb9]/30 p-3 z-40 animate-in fade-in zoom-in-95">
                  <div className="flex justify-between items-center px-2 py-1 mb-2 border-b border-[#bccbb9]/20">
                    <span className="text-[11px] font-bold text-[#545f73] uppercase tracking-wider">
                      Quick Station Lookup
                    </span>
                    <button
                      onClick={() => setIsSearchOpen(false)}
                      className="text-xs text-[#545f73] hover:text-[#0b1c30]"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="max-h-60 overflow-y-auto space-y-1.5">
                    {filteredStations.map(station => (
                      <div
                        key={station.id}
                        onClick={() => {
                          if (onSelectStation) onSelectStation(station);
                          setIsSearchOpen(false);
                          setActiveTab('bookings');
                        }}
                        className="p-2.5 rounded-xl hover:bg-[#eff4ff] cursor-pointer transition-colors flex items-center justify-between"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="text-xs font-bold text-[#0b1c30] truncate">{station.name}</div>
                          <div className="text-[11px] text-[#545f73] truncate">{station.address}</div>
                        </div>
                        <span className="text-xs font-bold text-[#006e2f] shrink-0">
                          ₹{station.ratePerKwh.toFixed(2)}/kWh
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Navigation Items List in Strict 1-2-3-4 Sequence */}
          <nav className="space-y-1.5">
            {navItems.map(item => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  id={`sidebar-nav-${item.id}`}
                  title={isCollapsed ? item.label : undefined}
                  className={`w-full flex items-center ${
                    isCollapsed ? 'justify-center p-3' : 'justify-between px-3.5 py-3'
                  } rounded-xl font-semibold text-sm transition-all duration-150 relative group ${
                    isActive
                      ? 'bg-[#006e2f] text-white shadow-xs'
                      : 'text-[#545f73] hover:bg-[#eff4ff] hover:text-[#006e2f]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[22px] shrink-0">
                      {item.icon}
                    </span>
                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </div>

                  {!isCollapsed && item.badge && (
                    <span
                      className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-white/20 text-white' : 'bg-[#dce9ff] text-[#006e2f]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}

                  {/* Floating tooltip for collapsed view */}
                  {isCollapsed && (
                    <div className="absolute left-full ml-3 px-2.5 py-1 bg-[#0b1c30] text-white text-xs font-medium rounded-lg shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap">
                      {item.label}
                      {item.badge && ` (${item.badge})`}
                    </div>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section: User Profile & Notifications */}
        <div className="flex flex-col gap-3 pt-4 border-t border-[#bccbb9]/20">
          {/* User Card & Switch/Auth Action */}
          <div
            className={`flex items-center ${
              isCollapsed ? 'justify-center flex-col gap-2' : 'justify-between p-2.5 bg-[#f8f9ff] hover:bg-[#eff4ff] rounded-xl border border-[#bccbb9]/20 transition-colors'
            }`}
          >
            <button
              onClick={() => {
                if (onOpenAuth) onOpenAuth();
                else setActiveTab('auth');
              }}
              title="Click to Switch Account or Sign In"
              className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group flex-1"
            >
              <img
                src={currentUser?.avatarUrl || "https://lh3.googleusercontent.com/aida-public/AB6AXuASxdTDeFKMN-BUGAfqprcBJeBeNy5y3yuwrRAraM2DyREp-iWPQvDa_XLTilDvzKqcX_cx1dHLgfk7FVXxJ-ayae_u38WtpMbM_QYgN095FgS2xTpZG7le_-XhtlFsYRg8NPQsX3otYKs9Ulp4y9ltaD9eB4LGRUTR5pbDkSDg9Iwq_sjOazyBrrrySm3LL91fpI18HhOeXBggFuEeWy1uVM5gOapkmFZUbtcEO6A3oLcwFKnjITbA"}
                alt={currentUser?.name || "User"}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-[#006e2f]/20 shrink-0 group-hover:ring-[#006e2f]"
              />
              {!isCollapsed && (
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[#0b1c30] truncate group-hover:text-[#006e2f]">
                    {currentUser?.name || "Rahul Sharma"}
                  </div>
                  <div className="text-[10px] text-[#006e2f] font-semibold truncate flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#006e2f]"></span>
                    {currentUser?.role === 'owner'
                      ? (currentUser?.companyName || 'Station Owner Pro')
                      : (currentUser?.vehicleModel || 'Nexon EV Max (62%)')}
                  </div>
                </div>
              )}
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                id="sidebar-notifications-btn"
                title="Notifications"
                className="p-1.5 rounded-lg text-[#545f73] hover:text-[#006e2f] hover:bg-[#eff4ff] transition-colors relative cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">notifications</span>
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#006e2f]"></span>
                )}
              </button>

              {/* Notification Popover */}
              {isNotificationsOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setIsNotificationsOpen(false)}
                  />
                  <div className="absolute left-0 sm:left-auto bottom-full mb-2 sm:right-0 w-72 bg-white rounded-2xl shadow-xl border border-[#bccbb9]/30 p-3.5 z-40 animate-in fade-in zoom-in-95">
                    <div className="flex justify-between items-center pb-2 mb-2 border-b border-[#bccbb9]/20">
                      <span className="text-xs font-bold text-[#0b1c30]">Notifications (2)</span>
                      <button
                        onClick={() => setIsNotificationsOpen(false)}
                        className="text-xs text-[#545f73] hover:text-[#0b1c30] cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-100">
                        <div className="font-bold text-[#004b1e]">Upcoming Session Reminder</div>
                        <p className="text-[11px] text-[#545f73] mt-0.5">
                          Connaught Place EV Hub slot starts in 1h 44m.
                        </p>
                      </div>
                      <div className="p-2 bg-[#eff4ff] rounded-xl border border-[#d3e4fe]">
                        <div className="font-bold text-[#0b1c30]">Grid Off-Peak Incentive</div>
                        <p className="text-[11px] text-[#545f73] mt-0.5">
                          Charging rates reduced to ₹14.50/kWh post 10 PM.
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
