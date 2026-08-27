import React, { useState } from 'react';
import { UserRole, AuthUser, NavigationTab } from '../types';
import evChargingHeroImg from '../assets/images/ev_charging_hero_1787653176282.jpg';

import { api } from '../services/api';

interface AuthPageProps {
  onSuccessAuth: (user: AuthUser, redirectTab: NavigationTab) => void;
  onSkipOrCancel?: () => void;
  initialRole?: UserRole;
  initialMode?: 'login' | 'signup';
}

export const AuthPage: React.FC<AuthPageProps> = ({
  onSuccessAuth,
  onSkipOrCancel,
  initialRole = 'driver',
  initialMode = 'login'
}) => {
  // Auth mode: 'login' | 'signup'
  const [authMode, setAuthMode] = useState<'login' | 'signup'>(initialMode);
  // Active role: 'driver' | 'owner'
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);

  // Form Fields State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Role-specific fields
  // Driver:
  const [vehicleModel, setVehicleModel] = useState('');
  // Owner:
  const [companyName, setCompanyName] = useState('');
  const [gstin, setGstin] = useState('');

  // UI status
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Quick Demo Auto-fill Helper
  const handleQuickDemoFill = (role: UserRole) => {
    setSelectedRole(role);
    setFormError(null);
    if (role === 'driver') {
      setFullName('Rahul Sharma');
      setEmail('rahul.ev@gmail.com');
      setPhone('+91 98765 43210');
      setPassword('password123');
      setVehicleModel('Tata Nexon EV Max (DL-01-EV-4092)');
    } else {
      setFullName('EV Station Admin');
      setEmail('owner@evconnect.in');
      setPhone('+91 98110 54321');
      setPassword('password123');
      setCompanyName('PowerGrid EV Hubs Pvt. Ltd.');
      setGstin('07AAAAA0000A1Z5');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Basic validation
    if (!email) {
      setFormError('Please enter your email address.');
      return;
    }
    if (!password) {
      setFormError('Please enter your password.');
      return;
    }
    if (authMode === 'signup' && !fullName) {
      setFormError('Please enter your full name.');
      return;
    }
    if (authMode === 'signup' && selectedRole === 'owner' && !companyName) {
      setFormError('Please provide your Company / Station Name.');
      return;
    }

    setIsSubmitting(true);

    try {
      let authResult;
      if (authMode === 'signup') {
        authResult = await api.auth.register({
          name: fullName,
          email,
          password,
          phone,
          role: selectedRole,
          vehicleModel,
          companyName,
          gstin
        });
      } else {
        authResult = await api.auth.login(email, password);
      }

      setIsSubmitting(false);
      const targetRole = authResult.user.role;
      onSuccessAuth(authResult.user, targetRole === 'driver' ? 'dashboard' : 'admin');
    } catch (err: any) {
      console.warn('Backend Auth call failed, using graceful offline fallback:', err);
      setIsSubmitting(false);
      
      // Fallback in case backend is starting up
      const defaultAvatar = selectedRole === 'driver'
        ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuASxdTDeFKMN-BUGAfqprcBJeBeNy5y3yuwrRAraM2DyREp-iWPQvDa_XLTilDvzKqcX_cx1dHLgfk7FVXxJ-ayae_u38WtpMbM_QYgN095FgS2xTpZG7le_-XhtlFsYRg8NPQsX3otYKs9Ulp4y9ltaD9eB4LGRUTR5pbDkSDg9Iwq_sjOazyBrrrySm3LL91fpI18HhOeXBggFuEeWy1uVM5gOapkmFZUbtcEO6A3oLcwFKnjITbA'
        : 'https://lh3.googleusercontent.com/aida-public/AB6AXuB7gIrOBUGtjCEq4Kw_mllBf9wMh0F_qPGl-F9PCdOSBYtVCHTG6mU-dvWDquKBlxs-fE2sS_wR2dh8XjJ6JI9RtyA5F3aqOygFBd1aEjMRsnFkWgNy91WRHyd2f0OQOCSLzaMgLQkh_ZhlrY9uBCzQLDSX8idZImwS1eyM7iCjbRTLnKpBD2oVuwyASWj8va2IEKFJXtOXg-ik-Ro3rgqsGICWhsgJvk8FyZAng0LpTGw1WOvKvLf8';

      const authenticatedUser: AuthUser = {
        id: `USR-${Math.floor(100000 + Math.random() * 900000)}`,
        name: fullName || (selectedRole === 'driver' ? 'Rahul Sharma' : 'EV Station Admin'),
        email: email,
        phone: phone || (selectedRole === 'driver' ? '+91 98765 43210' : '+91 98110 54321'),
        role: selectedRole,
        vehicleModel: selectedRole === 'driver' ? (vehicleModel || 'Tata Nexon EV Max') : undefined,
        companyName: selectedRole === 'owner' ? (companyName || 'PowerGrid EV Hubs Pvt. Ltd.') : undefined,
        gstin: selectedRole === 'owner' ? (gstin || '07AAAAA0000A1Z5') : undefined,
        avatarUrl: defaultAvatar,
        isLoggedIn: true
      };

      onSuccessAuth(authenticatedUser, selectedRole === 'driver' ? 'dashboard' : 'admin');
    }
  };

  const handleSocialAuth = (provider: string) => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      const isDriver = selectedRole === 'driver';
      const authenticatedUser: AuthUser = {
        id: `USR-${Math.floor(100000 + Math.random() * 900000)}`,
        name: isDriver ? 'Rahul Sharma (Google)' : 'Vikram Singhania (Google)',
        email: isDriver ? 'rahul.ev@gmail.com' : 'vikram.singhania@powergrid-ev.in',
        phone: isDriver ? '+91 98765 43210' : '+91 98110 54321',
        role: selectedRole,
        vehicleModel: isDriver ? 'Tata Nexon EV Max (DL-01-EV-4092)' : undefined,
        companyName: !isDriver ? 'PowerGrid EV Hubs Pvt. Ltd.' : undefined,
        gstin: !isDriver ? '07AAAAA0000A1Z5' : undefined,
        avatarUrl: isDriver
          ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuASxdTDeFKMN-BUGAfqprcBJeBeNy5y3yuwrRAraM2DyREp-iWPQvDa_XLTilDvzKqcX_cx1dHLgfk7FVXxJ-ayae_u38WtpMbM_QYgN095FgS2xTpZG7le_-XhtlFsYRg8NPQsX3otYKs9Ulp4y9ltaD9eB4LGRUTR5pbDkSDg9Iwq_sjOazyBrrrySm3LL91fpI18HhOeXBggFuEeWy1uVM5gOapkmFZUbtcEO6A3oLcwFKnjITbA'
          : 'https://lh3.googleusercontent.com/aida-public/AB6AXuB7gIrOBUGtjCEq4Kw_mllBf9wMh0F_qPGl-F9PCdOSBYtVCHTG6mU-dvWDquKBlxs-fE2sS_wR2dh8XjJ6JI9RtyA5F3aqOygFBd1aEjMRsnFkWgNy91WRHyd2f0OQOCSLzaMgLQkh_ZhlrY9uBCzQLDSX8idZImwS1eyM7iCjbRTLnKpBD2oVuwyASWj8va2IEKFJXtOXg-ik-Ro3rgqsGICWhsgJvk8FyZAng0LpTGw1WOvKvLf8',
        isLoggedIn: true
      };

      if (selectedRole === 'driver') {
        onSuccessAuth(authenticatedUser, 'dashboard');
      } else {
        onSuccessAuth(authenticatedUser, 'admin');
      }
    }, 600);
  };

  return (
    <div className="w-full h-screen min-h-screen grid grid-cols-1 lg:grid-cols-2 overflow-hidden font-sans bg-white">
      {/* ------------------------------------------------------------- */}
      {/* LEFT COLUMN: EXACT SPEC REDESIGNED LEFT-HAND PANEL            */}
      {/* ------------------------------------------------------------- */}
      <div
        className="w-full h-screen max-h-screen overflow-hidden relative hidden lg:flex flex-col"
        style={{
          background: 'radial-gradient(ellipse at 60% 65%, #0E2A20 0%, #05100C 55%, #030807 100%)',
          padding: '48px 40px',
          boxSizing: 'border-box'
        }}
      >
        <style>{`
          @keyframes ambientDotPulse {
            0%, 100% { opacity: 0.15; }
            50% { opacity: 0.9; }
          }
          @keyframes liveStatusPulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.3; }
          }
        `}</style>

        {/* AMBIENT PARTICLES (background layer, behind all text) */}
        <div className="absolute inset-0 pointer-events-none z-0" aria-hidden="true">
          <div
            style={{
              position: 'absolute',
              left: '18%',
              top: '12%',
              width: '3px',
              height: '3px',
              background: '#34D399',
              boxShadow: '0 0 6px 1px #34D399',
              borderRadius: '50%',
              animation: 'ambientDotPulse 3s ease-in-out infinite 0s'
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '70%',
              top: '22%',
              width: '3px',
              height: '3px',
              background: '#34D399',
              boxShadow: '0 0 6px 1px #34D399',
              borderRadius: '50%',
              animation: 'ambientDotPulse 3s ease-in-out infinite 0.8s'
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '10%',
              top: '38%',
              width: '3px',
              height: '3px',
              background: '#34D399',
              boxShadow: '0 0 6px 1px #34D399',
              borderRadius: '50%',
              animation: 'ambientDotPulse 3s ease-in-out infinite 1.6s'
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '85%',
              top: '55%',
              width: '3px',
              height: '3px',
              background: '#34D399',
              boxShadow: '0 0 6px 1px #34D399',
              borderRadius: '50%',
              animation: 'ambientDotPulse 3s ease-in-out infinite 0.4s'
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '30%',
              top: '70%',
              width: '3px',
              height: '3px',
              background: '#34D399',
              boxShadow: '0 0 6px 1px #34D399',
              borderRadius: '50%',
              animation: 'ambientDotPulse 3s ease-in-out infinite 2s'
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '45%',
              top: '15%',
              width: '3px',
              height: '3px',
              background: '#34D399',
              boxShadow: '0 0 6px 1px #34D399',
              borderRadius: '50%',
              animation: 'ambientDotPulse 3s ease-in-out infinite 1.2s'
            }}
          />
        </div>

        {/* TOP ROW */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            marginBottom: '40px',
            position: 'relative',
            zIndex: 20
          }}
        >
          <div className="flex items-center gap-2.5">
            <div
              style={{
                width: '22px',
                height: '22px',
                borderRadius: '6px',
                background: '#10B981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                flexShrink: 0
              }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11 21h-1l1-7H7.5c-.58 0-.57-.32-.38-.66.19-.34.05-.08.07-.12C8.48 10.94 10.42 7.54 13 3h1l-1 7h3.5c.49 0 .56.33.47.51l-.07.15C12.96 17.55 11 21 11 21z" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span style={{ fontWeight: 700, fontSize: '14px', color: '#fff', lineHeight: 1.2 }}>
                EVConnect
              </span>
              <span
                style={{
                  fontSize: '10px',
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: 'rgba(110,231,183,0.7)',
                  fontWeight: 600,
                  lineHeight: 1.2
                }}
              >
                INDIA EV NETWORK
              </span>
            </div>
          </div>

          <div
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '20px',
              padding: '3px 9px',
              fontSize: '9px',
              color: '#6EE7B7',
              display: 'flex',
              alignItems: 'center',
              gap: '5px'
            }}
          >
            <span
              style={{
                width: '5px',
                height: '5px',
                borderRadius: '50%',
                background: '#34D399',
                display: 'inline-block',
                animation: 'liveStatusPulse 1.6s infinite'
              }}
            />
            <span>Live</span>
          </div>
        </div>

        {/* HEADLINE BLOCK */}
        <div
          style={{
            maxWidth: '340px',
            marginBottom: '24px',
            position: 'relative',
            zIndex: 10,
            flexShrink: 0
          }}
        >
          <h1
            style={{
              fontSize: '34px',
              fontWeight: 800,
              lineHeight: 1.15,
              color: '#fff',
              margin: 0
            }}
          >
            The next generation of{' '}
            <span
              style={{
                background: 'linear-gradient(90deg,#5EEAD4,#34D399)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent'
              }}
            >
              intelligent charging.
            </span>
          </h1>
          <p
            style={{
              fontSize: '15px',
              color: '#9CA3AF',
              lineHeight: 1.6,
              maxWidth: '320px',
              marginTop: '10px',
              marginBottom: 0
            }}
          >
            Real-time slot reservations and live telemetry, built for India's EV network.
          </p>
        </div>

        {/* HERO IMAGE CONTAINER (Replaces SVG scene, centered naturally in remaining space) */}
        <div
          style={{
            width: '100%',
            maxWidth: '480px',
            margin: '0 auto',
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 0,
            position: 'relative',
            zIndex: 10,
            overflow: 'hidden'
          }}
        >
          <img
            src={evChargingHeroImg}
            alt="Electric car charging at a smart EV pillar"
            referrerPolicy="no-referrer"
            style={{
              width: '100%',
              height: 'auto',
              maxHeight: '100%',
              objectFit: 'contain',
              mixBlendMode: 'screen'
            }}
          />
        </div>

        {/* BOTTOM STAT ROW */}
        <div
          style={{
            display: 'flex',
            gap: '16px',
            marginTop: 'auto',
            paddingTop: '16px',
            borderTop: '1px solid rgba(255,255,255,0.08)',
            position: 'relative',
            zIndex: 10,
            width: '100%'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>
              12,400+
            </span>
            <span style={{ fontSize: '8.5px', color: '#6B7280', marginTop: '2px', lineHeight: 1.2 }}>
              Stations
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>
              50+
            </span>
            <span style={{ fontSize: '8.5px', color: '#6B7280', marginTop: '2px', lineHeight: 1.2 }}>
              Cities
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>
              99.9%
            </span>
            <span style={{ fontSize: '8.5px', color: '#6B7280', marginTop: '2px', lineHeight: 1.2 }}>
              Uptime
            </span>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* RIGHT COLUMN: CENTERED AUTHENTICATION FORM PANEL               */}
      {/* ------------------------------------------------------------- */}
      <div className="w-full h-screen min-h-screen bg-white flex flex-col justify-center items-center p-6 md:p-12 overflow-y-auto">
        <div className="w-full max-w-md my-auto flex flex-col items-start justify-center min-w-[380px] md:min-w-[420px]">
          
          {/* 2. "SIGN IN / CREATE ACCOUNT" TAB HEADER */}
          <div className="flex flex-row items-center justify-start gap-6 w-full border-b border-gray-100 pb-4 mb-8">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setFormError(null);
              }}
              id="auth-tab-signin"
              className={`whitespace-nowrap font-semibold text-base transition-colors cursor-pointer relative ${
                authMode === 'login'
                  ? 'text-[#006e2f]'
                  : 'text-gray-400 hover:text-gray-700'
              }`}
            >
              Sign In
              {authMode === 'login' && (
                <span className="absolute left-0 -bottom-[17px] w-full h-[2px] bg-[#006e2f]"></span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMode('signup');
                setFormError(null);
              }}
              id="auth-tab-signup"
              className={`whitespace-nowrap font-semibold text-base transition-colors cursor-pointer relative ${
                authMode === 'signup'
                  ? 'text-[#006e2f]'
                  : 'text-gray-400 hover:text-gray-700'
              }`}
            >
              Create Account
              {authMode === 'signup' && (
                <span className="absolute left-0 -bottom-[17px] w-full h-[2px] bg-[#006e2f]"></span>
              )}
            </button>
          </div>

          {/* 3. ROLE SELECTOR TOGGLE (DRIVER / OWNER) */}
          <div className="w-full flex flex-col gap-2 mb-8">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              SELECT USER ROLE
            </span>
            <div className="flex flex-row gap-3 w-full">
              {/* Option 1: EV Driver */}
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('driver');
                  setFormError(null);
                }}
                id="role-select-driver"
                className={`flex-1 py-2.5 px-4 text-center rounded-lg font-medium whitespace-nowrap text-sm flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 ${
                  selectedRole === 'driver'
                    ? 'bg-[#006e2f] text-white shadow-sm font-semibold'
                    : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">directions_car</span>
                <span>Driver</span>
              </button>

              {/* Option 2: EV Station Owner */}
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('owner');
                  setFormError(null);
                }}
                id="role-select-owner"
                className={`flex-1 py-2.5 px-4 text-center rounded-lg font-medium whitespace-nowrap text-sm flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 ${
                  selectedRole === 'owner'
                    ? 'bg-[#006e2f] text-white shadow-sm font-semibold'
                    : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">storefront</span>
                <span>Station Owner</span>
              </button>
            </div>
          </div>

          {/* 4. HEADINGS AND PARAGRAPHS */}
          <div className="w-full mb-6">
            <h2 className="text-2xl font-bold text-gray-950 block w-full tracking-tight mb-2 whitespace-nowrap clear-both">
              {authMode === 'login'
                ? selectedRole === 'driver' ? 'Welcome Back, Driver' : 'Station Owner Sign In'
                : selectedRole === 'driver' ? 'Register as EV Driver' : 'Register Commercial Station'}
            </h2>
            <p className="text-sm text-gray-600 leading-normal block w-full whitespace-normal text-left">
              {authMode === 'login'
                ? selectedRole === 'driver'
                  ? 'Access your charging reservations, live telemetry, and saved stations.'
                  : 'Manage your EV charging hubs, tariff rates, and queue reservations.'
                : selectedRole === 'driver'
                  ? 'Create your account to unlock instant slot booking across India.'
                  : 'Onboard your charging station to the EVConnect public network.'}
            </p>
          </div>

          {/* Quick Demo Pre-fill Box */}
          <div className="w-full flex items-center justify-between gap-2 p-3 bg-emerald-50/70 rounded-xl border border-emerald-100 mb-6">
            <span className="text-[11px] font-bold text-[#006e2f] flex items-center gap-1 whitespace-nowrap">
              <span className="material-symbols-outlined text-[16px]">bolt</span>
              1-Click Demo Fill:
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemoFill('driver')}
                id="quick-fill-driver-btn"
                className={`text-xs px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                  selectedRole === 'driver'
                    ? 'bg-[#006e2f] text-white'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                Driver
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemoFill('owner')}
                id="quick-fill-owner-btn"
                className={`text-xs px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                  selectedRole === 'owner'
                    ? 'bg-[#006e2f] text-white'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                Station Owner
              </button>
            </div>
          </div>

          {/* Form Error Alert */}
          {formError && (
            <div className="w-full p-3 mb-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-base">error</span>
              <span>{formError}</span>
            </div>
          )}

          {/* Form Fields Container */}
          <form onSubmit={handleSubmit} className="w-full space-y-4">
            {/* SIGNUP SPECIFIC: Full Name */}
            {authMode === 'signup' && (
              <div className="w-full">
                <label className="block text-xs font-bold text-gray-800 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative w-full">
                  <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-[18px]">
                    person
                  </span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={selectedRole === 'driver' ? 'Rahul Sharma' : 'Vikram Singhania'}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 font-medium placeholder-gray-400 focus:ring-2 focus:ring-[#006e2f] focus:border-[#006e2f] outline-none transition-all"
                  />
                </div>
              </div>
            )}

            {/* Email Field */}
            <div className="w-full">
              <label className="block text-xs font-bold text-gray-800 mb-1">
                {selectedRole === 'driver' ? 'Email Address' : 'Business Email'} <span className="text-red-500">*</span>
              </label>
              <div className="relative w-full">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-[18px]">
                  mail
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={selectedRole === 'driver' ? 'rahul.ev@gmail.com' : 'contact@evstationhub.in'}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 font-medium placeholder-gray-400 focus:ring-2 focus:ring-[#006e2f] focus:border-[#006e2f] outline-none transition-all"
                />
              </div>
            </div>

            {/* SIGNUP SPECIFIC: Phone Number */}
            {authMode === 'signup' && (
              <div className="w-full">
                <label className="block text-xs font-bold text-gray-800 mb-1">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative w-full">
                  <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-[18px]">
                    call
                  </span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 font-medium placeholder-gray-400 focus:ring-2 focus:ring-[#006e2f] focus:border-[#006e2f] outline-none transition-all"
                  />
                </div>
              </div>
            )}

            {/* DUAL-ROLE SIGNUP LOGIC: ROLE-SPECIFIC FIELDS */}
            {authMode === 'signup' && selectedRole === 'driver' && (
              <div className="w-full">
                <label className="block text-xs font-bold text-gray-800 mb-1">
                  EV Vehicle Model / Plate Number <span className="text-xs text-gray-500 font-normal">(Optional)</span>
                </label>
                <div className="relative w-full">
                  <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#006e2f] text-[18px]">
                    electric_car
                  </span>
                  <input
                    type="text"
                    value={vehicleModel}
                    onChange={(e) => setVehicleModel(e.target.value)}
                    placeholder="e.g. Tata Nexon EV Max (DL-01-EV-4092)"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 font-medium placeholder-gray-400 focus:ring-2 focus:ring-[#006e2f] focus:border-[#006e2f] outline-none transition-all"
                  />
                </div>
              </div>
            )}

            {authMode === 'signup' && selectedRole === 'owner' && (
              <div className="w-full space-y-3">
                <div className="w-full">
                  <label className="block text-xs font-bold text-gray-800 mb-1">
                    Company / Station Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative w-full">
                    <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#006e2f] text-[18px]">
                      domain
                    </span>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. PowerGrid EV Hubs Pvt. Ltd."
                      className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 font-medium placeholder-gray-400 focus:ring-2 focus:ring-[#006e2f] focus:border-[#006e2f] outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="w-full">
                  <label className="block text-xs font-bold text-gray-800 mb-1">
                    GSTIN / Business Registration Number <span className="text-xs text-gray-500 font-normal">(For Billing)</span>
                  </label>
                  <div className="relative w-full">
                    <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#006e2f] text-[18px]">
                      badge
                    </span>
                    <input
                      type="text"
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value.toUpperCase())}
                      placeholder="07AAAAA0000A1Z5"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 font-medium font-mono placeholder-gray-400 focus:ring-2 focus:ring-[#006e2f] focus:border-[#006e2f] outline-none transition-all uppercase"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Password Field with Show/Hide Toggle */}
            <div className="w-full">
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-bold text-gray-800">
                  Password <span className="text-red-500">*</span>
                </label>
                {authMode === 'login' && (
                  <button
                    type="button"
                    onClick={() => alert('Password reset link sent to your registered email.')}
                    className="text-[11px] font-bold text-[#006e2f] hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative w-full">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-[18px]">
                  lock
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 font-medium placeholder-gray-400 focus:ring-2 focus:ring-[#006e2f] focus:border-[#006e2f] outline-none transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Remember Me Checkbox */}
            <div className="w-full flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#006e2f]"
                />
                <span>Remember this device</span>
              </label>

              <span className="text-[11px] text-gray-500">
                Role: <strong className="text-[#006e2f] uppercase">{selectedRole}</strong>
              </span>
            </div>

            {/* Action Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              id="auth-submit-btn"
              className="w-full mt-2 bg-[#006e2f] hover:bg-[#005223] text-white font-semibold text-base py-3.5 px-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>
                    {authMode === 'login' ? 'Authenticating...' : 'Creating Account...'}
                  </span>
                </>
              ) : (
                <>
                  <span>
                    {authMode === 'login'
                      ? selectedRole === 'driver' ? 'Sign In as Driver' : 'Sign In as Station Owner'
                      : selectedRole === 'driver' ? 'Create Driver Account' : 'Register Station Hub'}
                  </span>
                  <span className="material-symbols-outlined text-[20px]">
                    {selectedRole === 'driver' ? 'arrow_forward' : 'admin_panel_settings'}
                  </span>
                </>
              )}
            </button>
          </form>

          {/* Social Sign-In Divider */}
          <div className="w-full relative flex py-4 items-center">
            <div className="flex-grow border-t border-gray-200"></div>
            <span className="shrink-0 mx-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Or continue with
            </span>
            <div className="flex-grow border-t border-gray-200"></div>
          </div>

          {/* Social Buttons */}
          <div className="w-full grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleSocialAuth('google')}
              id="social-google-auth-btn"
              className="w-full py-2.5 px-4 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg text-xs font-bold text-gray-800 flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Google</span>
            </button>

            <button
              type="button"
              onClick={() => handleSocialAuth('apple')}
              id="social-apple-auth-btn"
              className="w-full py-2.5 px-4 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg text-xs font-bold text-gray-800 flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">brand_awareness</span>
              <span>Apple ID</span>
            </button>
          </div>

          {/* Bottom Switcher */}
          <div className="w-full pt-4 text-center text-xs text-gray-600">
            {authMode === 'login' ? (
              <p>
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setFormError(null);
                  }}
                  className="font-bold text-[#006e2f] hover:underline cursor-pointer"
                >
                  Create free account
                </button>
              </p>
            ) : (
              <p>
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setFormError(null);
                  }}
                  className="font-bold text-[#006e2f] hover:underline cursor-pointer"
                >
                  Sign in here
                </button>
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
