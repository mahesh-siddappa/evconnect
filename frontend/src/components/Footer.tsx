import React, { useState } from 'react';

export const Footer: React.FC = () => {
  const [modalTitle, setModalTitle] = useState<string | null>(null);

  return (
    <>
      <footer className="bg-[#d3e4fe]/40 border-t border-[#bccbb9]/20 w-full mt-auto py-10">
        <div className="w-full px-4 sm:px-6 md:px-10 max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <div className="flex items-center gap-2 mb-1">
              <span className="material-symbols-outlined text-[#006e2f] text-2xl fill">ev_station</span>
              <span className="text-xl font-bold text-[#006e2f]">VoltFlow</span>
            </div>
            <p className="text-sm text-[#545f73]">
              © 2024 VoltFlow Inc. Driving the future of clean energy.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-sm text-[#586377]">
            <button
              onClick={() => setModalTitle('Privacy Policy')}
              className="hover:text-[#006e2f] transition-colors"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => setModalTitle('Terms of Service')}
              className="hover:text-[#006e2f] transition-colors"
            >
              Terms of Service
            </button>
            <button
              onClick={() => setModalTitle('Help Center')}
              className="hover:text-[#006e2f] transition-colors"
            >
              Help Center
            </button>
            <button
              onClick={() => setModalTitle('API Docs')}
              className="hover:text-[#006e2f] transition-colors"
            >
              API Docs
            </button>
            <button
              onClick={() => setModalTitle('Contact Us')}
              className="hover:text-[#006e2f] transition-colors"
            >
              Contact Us
            </button>
          </div>
        </div>
      </footer>

      {/* Interactive Modal for Footer Links */}
      {modalTitle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-[#bccbb9]/30 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-[#0b1c30]">{modalTitle}</h3>
              <button
                onClick={() => setModalTitle(null)}
                className="w-8 h-8 rounded-full bg-[#eff4ff] flex items-center justify-center text-[#545f73] hover:text-[#0b1c30]"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>
            <div className="text-sm text-[#545f73] space-y-3 leading-relaxed">
              {modalTitle === 'Privacy Policy' && (
                <p>
                  VoltFlow is dedicated to protecting EV driver telemetry and payment security.
                  All GPS trip routes, battery consumption metrics, and station reservations are
                  encrypted end-to-end according to global ISO/IEC 15118 EV standard protocols.
                </p>
              )}
              {modalTitle === 'Terms of Service' && (
                <p>
                  By reserving charging slots through VoltFlow, users agree to arrive within 10
                  minutes of scheduled booking windows to ensure equitable charger turnover.
                  Overstay idle fees apply 15 minutes after session completion.
                </p>
              )}
              {modalTitle === 'Help Center' && (
                <div>
                  <p className="mb-2">Need immediate roadside or charging station assistance?</p>
                  <div className="bg-[#eff4ff] p-3 rounded-xl text-xs space-y-1">
                    <div><strong>24/7 Driver Hotline:</strong> +1 (800) 555-VOLT</div>
                    <div><strong>Station Support:</strong> support@voltflow.energy</div>
                  </div>
                </div>
              )}
              {modalTitle === 'API Docs' && (
                <p>
                  Integrate VoltFlow Open Charge Point Protocol (OCPP 2.0.1) directly into your fleet
                  management systems or EV navigation software. Access our REST and WebSocket endpoints.
                </p>
              )}
              {modalTitle === 'Contact Us' && (
                <p>
                  Reach our headquarters in San Francisco, CA. Email us at hello@voltflow.energy or
                  chat with our live support agents directly from the mobile app.
                </p>
              )}
            </div>
            <button
              onClick={() => setModalTitle(null)}
              className="mt-6 w-full bg-[#006e2f] text-white py-2.5 rounded-full font-semibold text-sm hover:bg-[#22c55e] transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
