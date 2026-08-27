import { useState, useEffect } from 'react';
import { NavigationTab, ChargingStation, ActiveBooking, AuthUser, LanguageCode } from './types';
import { INITIAL_STATIONS, DEFAULT_ACTIVE_BOOKING } from './data/mockData';
import { api, getStoredUser } from './services/api';
import { getStoredLanguage, setStoredLanguage } from './services/i18n';
import { SidebarNavigation } from './components/SidebarNavigation';
import { TopNavbar } from './components/TopNavbar';
import { Footer } from './components/Footer';
import { DashboardPage } from './pages/DashboardPage';
import { TripPlannerPage } from './pages/TripPlannerPage';
import { BookingPage } from './pages/BookingPage';
import { AdminPage } from './pages/AdminPage';
import { MapExplorePage } from './pages/MapExplorePage';
import { AuthPage } from './pages/AuthPage';
import { DiagnosticsModal } from './components/DiagnosticsModal';
import { AddStationModal } from './components/AddStationModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('dashboard');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [stations, setStations] = useState<ChargingStation[]>(INITIAL_STATIONS);
  const [selectedStation, setSelectedStation] = useState<ChargingStation | null>(null);
  const [activeBooking, setActiveBooking] = useState<ActiveBooking>(DEFAULT_ACTIVE_BOOKING);
  const [isDiagnosticsOpen, setIsDiagnosticsOpen] = useState(false);
  const [isAddStationOpen, setIsAddStationOpen] = useState(false);
  const [authToast, setAuthToast] = useState<{ message: string; role: string } | null>(null);
  const [currentLang, setCurrentLang] = useState<LanguageCode>(getStoredLanguage);

  const handleLanguageChange = (lang: LanguageCode) => {
    setStoredLanguage(lang);
    setCurrentLang(lang);
  };

  // Authenticated User State (defaults to stored session or demo driver)
  const [currentUser, setCurrentUser] = useState<AuthUser>(() => {
    return getStoredUser() || {
      id: 'USR-892140',
      name: 'Rahul Sharma',
      email: 'rahul.ev@gmail.com',
      phone: '+91 98765 43210',
      role: 'driver',
      vehicleModel: 'Tata Nexon EV Max (DL-01-EV-4092)',
      avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuASxdTDeFKMN-BUGAfqprcBJeBeNy5y3yuwrRAraM2DyREp-iWPQvDa_XLTilDvzKqcX_cx1dHLgfk7FVXxJ-ayae_u38WtpMbM_QYgN095FgS2xTpZG7le_-XhtlFsYRg8NPQsX3otYKs9Ulp4y9ltaD9eB4LGRUTR5pbDkSDg9Iwq_sjOazyBrrrySm3LL91fpI18HhOeXBggFuEeWy1uVM5gOapkmFZUbtcEO6A3oLcwFKnjITbA',
      isLoggedIn: true
    };
  });

  // Load real stations and driver bookings from backend API on mount
  useEffect(() => {
    let isMounted = true;
    async function loadBackendData() {
      try {
        const fetchedStations = await api.stations.getAll();
        if (isMounted && fetchedStations && fetchedStations.length > 0) {
          setStations(fetchedStations);
        }
      } catch (err) {
        console.info('Backend initial stations fetch notice (using catalog cache):', err);
      }

      if (currentUser?.id && currentUser.role === 'driver') {
        try {
          const userBookings = await api.bookings.getDriverBookings(currentUser.id);
          if (isMounted && userBookings && userBookings.length > 0) {
            setActiveBooking(userBookings[0]);
          }
        } catch {
          // Keep local default active booking
        }
      }
    }
    loadBackendData();
    return () => { isMounted = false; };
  }, [currentUser?.id]);

  const handleNavigateToBooking = (stationId?: string) => {
    if (stationId) {
      const found = stations.find((s) => s.id === stationId);
      if (found) setSelectedStation(found);
    }
    setActiveTab('bookings');
  };

  const handleBookFromTripPlanner = (stopName: string) => {
    const matched = stations.find((s) => s.name.toLowerCase().includes(stopName.toLowerCase().split(' ')[0]));
    if (matched) {
      setSelectedStation(matched);
    } else {
      setSelectedStation(stations[0]); // Connaught Place EV Hub fallback
    }
    setActiveTab('bookings');
  };

  const handleConfirmBooking = (newBooking: ActiveBooking) => {
    setActiveBooking(newBooking);
    setActiveTab('dashboard');
  };

  const handleCancelBooking = async () => {
    if (activeBooking.id) {
      try {
        await api.bookings.cancel(activeBooking.id);
      } catch (e) {
        console.warn('Backend cancel sync:', e);
      }
    }
    setActiveBooking((prev) => ({
      ...prev,
      status: 'cancelled'
    }));
  };

  const handleAddStation = async (newStation: ChargingStation) => {
    try {
      const created = await api.stations.create(newStation);
      setStations((prev) => [created, ...prev]);
      setSelectedStation(created);
    } catch {
      setStations((prev) => [newStation, ...prev]);
      setSelectedStation(newStation);
    }
    setActiveTab('admin');
  };

  // Auth Success Handler with Dynamic Simulated Routing
  const handleSuccessAuth = (user: AuthUser, redirectTab: NavigationTab) => {
    setCurrentUser(user);
    setActiveTab(redirectTab);
    setAuthToast({
      message: `Welcome, ${user.name}! Switched to ${user.role === 'driver' ? 'EV Driver' : 'Station Owner'} Portal.`,
      role: user.role
    });
    setTimeout(() => {
      setAuthToast(null);
    }, 4500);
  };

  return (
    <div className="min-h-screen flex bg-[#f8f9ff] text-[#0b1c30] relative">
      {/* Toast Notification for Authentication / Routing feedback */}
      {authToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-[#0b1c30] text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-white/20 animate-in fade-in slide-in-from-bottom-5 duration-300">
          <div className="w-8 h-8 rounded-full bg-[#006e2f] flex items-center justify-center text-white shrink-0">
            <span className="material-symbols-outlined text-lg">
              {authToast.role === 'driver' ? 'directions_car' : 'storefront'}
            </span>
          </div>
          <div className="text-xs">
            <div className="font-bold text-white leading-tight">Authentication Successful</div>
            <div className="text-gray-300 mt-0.5">{authToast.message}</div>
          </div>
          <button
            onClick={() => setAuthToast(null)}
            className="text-gray-400 hover:text-white ml-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* When activeTab is 'auth', show full screen AuthPage */}
      {activeTab === 'auth' ? (
        <AuthPage
          onSuccessAuth={handleSuccessAuth}
          onSkipOrCancel={() => setActiveTab('dashboard')}
          initialRole={currentUser?.role || 'driver'}
        />
      ) : activeTab === 'admin' ? (
        /* Standalone Station Owner Dashboard View with single cohesive sidebar */
        <AdminPage
          onBackToDriver={() => setActiveTab('dashboard')}
          currentUser={currentUser}
          onOpenAuth={() => setActiveTab('auth')}
        />
      ) : (
        <>
          {/* Collapsible Left Side Navigation for EV Drivers */}
          <SidebarNavigation
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            isCollapsed={isCollapsed}
            setIsCollapsed={setIsCollapsed}
            stations={stations}
            onSelectStation={(st) => {
              setSelectedStation(st);
              setActiveTab('bookings');
            }}
            openAddStationModal={() => setIsAddStationOpen(true)}
            currentUser={currentUser}
            onOpenAuth={() => setActiveTab('auth')}
            currentLang={currentLang}
            onLanguageChange={handleLanguageChange}
          />

          {/* Main Content Area */}
          <div
            className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out ${
              isCollapsed ? 'md:ml-20' : 'md:ml-64'
            }`}
          >
            {/* Top Navbar */}
            <TopNavbar
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              stations={stations}
              onSelectStation={(st) => {
                setSelectedStation(st);
                setActiveTab('bookings');
              }}
              openAddStationModal={() => setIsAddStationOpen(true)}
              currentLang={currentLang}
              onLanguageChange={handleLanguageChange}
            />

            {/* Main Page Canvas Router */}
            <div className="flex-1 flex flex-col transition-opacity duration-300">
              {activeTab === 'dashboard' && (
                <DashboardPage
                  stations={stations}
                  activeBooking={activeBooking}
                  onNavigateToBooking={handleNavigateToBooking}
                  onNavigateToMap={() => setActiveTab('map')}
                  onNavigateToTripPlanner={() => setActiveTab('trip-planner')}
                  onOpenDiagnostics={() => setIsDiagnosticsOpen(true)}
                  onCancelBooking={handleCancelBooking}
                  currentUser={currentUser}
                  currentLang={currentLang}
                />
              )}

              {activeTab === 'map' && (
                <MapExplorePage
                  stations={stations}
                  onSelectStationForBooking={(st) => {
                    setSelectedStation(st);
                    setActiveTab('bookings');
                  }}
                  currentLang={currentLang}
                />
              )}

              {activeTab === 'trip-planner' && (
                <TripPlannerPage onBookStop={handleBookFromTripPlanner} currentLang={currentLang} />
              )}

              {activeTab === 'bookings' && (
                <BookingPage
                  selectedStation={selectedStation}
                  onConfirmBooking={handleConfirmBooking}
                  onCancel={() => setActiveTab('dashboard')}
                  currentLang={currentLang}
                />
              )}
            </div>

            {/* Footer - Shown on Driver Pages */}
            <Footer />
          </div>
        </>
      )}

      {/* Interactive Modals */}
      <DiagnosticsModal
        isOpen={isDiagnosticsOpen}
        onClose={() => setIsDiagnosticsOpen(false)}
      />

      <AddStationModal
        isOpen={isAddStationOpen}
        onClose={() => setIsAddStationOpen(false)}
        onAddStation={handleAddStation}
        onGoToAdmin={() => setActiveTab('admin')}
      />
    </div>
  );
}
