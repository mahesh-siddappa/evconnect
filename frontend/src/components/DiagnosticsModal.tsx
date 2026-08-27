import React from 'react';

interface DiagnosticsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DiagnosticsModal: React.FC<DiagnosticsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-2xl md:max-w-3xl max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-[#bccbb9]/30 flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex justify-between items-start mb-6 pb-4 border-b border-[#bccbb9]/20">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-[#006e2f] shadow-xs shrink-0">
                <span className="material-symbols-outlined text-[28px]">health_and_safety</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-xl sm:text-2xl text-[#0b1c30]">Vehicle Health Diagnostics</h3>
                  <span className="bg-emerald-100 text-[#004b1e] text-xs font-bold px-2.5 py-0.5 rounded-full">
                    ALL SYSTEMS OK
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#545f73] mt-0.5">
                  Tata Nexon EV Max • VIN: MAT612134K1 • Telemetry Live OTA Sync
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              id="close-diagnostics-top-btn"
              className="w-9 h-9 rounded-full bg-[#eff4ff] hover:bg-[#dce9ff] flex items-center justify-center text-[#545f73] hover:text-[#0b1c30] transition-colors cursor-pointer shrink-0"
              aria-label="Close Diagnostics"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          </div>

          {/* Battery Health Gauge Card */}
          <div className="bg-[#eff4ff] rounded-2xl p-5 mb-6 border border-[#d3e4fe]">
            <div className="flex justify-between items-center mb-3">
              <div>
                <span className="text-base font-bold text-[#0b1c30] block">High-Voltage Battery Pack Health</span>
                <span className="text-xs text-[#545f73]">Liquid-cooled IP67 lithium-ion battery system</span>
              </div>
              <span className="text-sm sm:text-base font-extrabold text-[#006e2f] bg-white px-3.5 py-1 rounded-full shadow-xs border border-[#bccbb9]/30">
                98.4% (Optimal)
              </span>
            </div>
            <div className="w-full bg-white h-4 rounded-full overflow-hidden p-0.5 border border-[#bccbb9]/30">
              <div className="bg-linear-to-r from-emerald-500 to-[#006e2f] h-full rounded-full w-[98.4%] transition-all duration-500"></div>
            </div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center text-xs text-[#545f73] mt-2.5 gap-1">
              <span>Minimal cell degradation across 12,450 km driven.</span>
              <span className="font-semibold text-[#006e2f]">Cell balance variance: &lt; 0.02V (Excellent)</span>
            </div>
          </div>

          {/* Detailed Diagnostics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 mb-6">
            <div className="p-4 bg-[#f8f9ff] rounded-2xl border border-[#bccbb9]/30 flex flex-col justify-between">
              <div className="text-xs text-[#545f73] flex items-center gap-1.5 mb-1.5">
                <span className="material-symbols-outlined text-[18px] text-blue-600">device_thermostat</span>
                <span className="font-semibold uppercase tracking-wider text-[10px]">Pack Temperature</span>
              </div>
              <div className="font-bold text-xl text-[#0b1c30]">23.5 °C</div>
              <div className="text-xs text-emerald-700 font-medium mt-1">Optimal Operating Zone</div>
            </div>

            <div className="p-4 bg-[#f8f9ff] rounded-2xl border border-[#bccbb9]/30 flex flex-col justify-between">
              <div className="text-xs text-[#545f73] flex items-center gap-1.5 mb-1.5">
                <span className="material-symbols-outlined text-[18px] text-amber-600">tire_repair</span>
                <span className="font-semibold uppercase tracking-wider text-[10px]">Tire Pressure (TPMS)</span>
              </div>
              <div className="font-bold text-xl text-[#0b1c30]">38.2 PSI</div>
              <div className="text-xs text-emerald-700 font-medium mt-1">All 4 Wheels Balanced</div>
            </div>

            <div className="p-4 bg-[#f8f9ff] rounded-2xl border border-[#bccbb9]/30 flex flex-col justify-between">
              <div className="text-xs text-[#545f73] flex items-center gap-1.5 mb-1.5">
                <span className="material-symbols-outlined text-[18px] text-emerald-600">eco</span>
                <span className="font-semibold uppercase tracking-wider text-[10px]">Lifetime CO₂ Saved</span>
              </div>
              <div className="font-bold text-xl text-[#006e2f]">1,420 kg</div>
              <div className="text-xs text-[#545f73] mt-1">Equivalent to 68 trees planted</div>
            </div>

            <div className="p-4 bg-[#f8f9ff] rounded-2xl border border-[#bccbb9]/30 flex flex-col justify-between">
              <div className="text-xs text-[#545f73] flex items-center gap-1.5 mb-1.5">
                <span className="material-symbols-outlined text-[18px] text-[#006e2f]">speed</span>
                <span className="font-semibold uppercase tracking-wider text-[10px]">Driving Efficiency</span>
              </div>
              <div className="font-bold text-xl text-[#0b1c30]">142 Wh/km</div>
              <div className="text-xs text-emerald-700 font-medium mt-1">+9% above city benchmark</div>
            </div>

            <div className="p-4 bg-[#f8f9ff] rounded-2xl border border-[#bccbb9]/30 flex flex-col justify-between">
              <div className="text-xs text-[#545f73] flex items-center gap-1.5 mb-1.5">
                <span className="material-symbols-outlined text-[18px] text-indigo-600">electric_bolt</span>
                <span className="font-semibold uppercase tracking-wider text-[10px]">Regen Braking</span>
              </div>
              <div className="font-bold text-xl text-[#0b1c30]">Level 3 (Max)</div>
              <div className="text-xs text-emerald-700 font-medium mt-1">18.4% energy recuperated</div>
            </div>

            <div className="p-4 bg-[#f8f9ff] rounded-2xl border border-[#bccbb9]/30 flex flex-col justify-between">
              <div className="text-xs text-[#545f73] flex items-center gap-1.5 mb-1.5">
                <span className="material-symbols-outlined text-[18px] text-purple-600">shield</span>
                <span className="font-semibold uppercase tracking-wider text-[10px]">HV Insulation</span>
              </div>
              <div className="font-bold text-xl text-[#0b1c30]">500 MΩ</div>
              <div className="text-xs text-emerald-700 font-medium mt-1">Exceeds AIS-038 standards</div>
            </div>
          </div>

          {/* Subsystems Status List */}
          <div className="space-y-2.5 mb-6">
            <div className="text-xs font-bold text-[#545f73] uppercase tracking-wider">
              Critical Subsystems Health
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="flex items-center justify-between p-3 bg-[#f8f9ff] rounded-xl text-xs border border-[#bccbb9]/20">
                <span className="text-[#0b1c30] font-semibold">On-board Charger & Inverter (OBC)</span>
                <span className="text-emerald-700 font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">check_circle</span> Normal
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-[#f8f9ff] rounded-xl text-xs border border-[#bccbb9]/20">
                <span className="text-[#0b1c30] font-semibold">Thermal Cooling Pump Loop</span>
                <span className="text-emerald-700 font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">check_circle</span> Normal
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-[#f8f9ff] rounded-xl text-xs border border-[#bccbb9]/20">
                <span className="text-[#0b1c30] font-semibold">CCS2 DC Fast Port Interlock</span>
                <span className="text-emerald-700 font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">check_circle</span> Ready
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-[#f8f9ff] rounded-xl text-xs border border-[#bccbb9]/20">
                <span className="text-[#0b1c30] font-semibold">12V Auxiliary Starter Battery</span>
                <span className="text-emerald-700 font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">check_circle</span> 13.8V (Good)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-[#bccbb9]/20 flex flex-col sm:flex-row justify-between items-center gap-3">
          <span className="text-xs text-[#545f73]">
            Last full diagnostic scan: Today, 2 minutes ago
          </span>
          <button
            onClick={onClose}
            id="close-diagnostics-bottom-btn"
            className="w-full sm:w-auto px-8 py-3 bg-[#006e2f] hover:bg-[#005223] text-white font-bold rounded-full transition-all text-xs shadow-xs cursor-pointer"
          >
            Done & Close
          </button>
        </div>
      </div>
    </div>
  );
};
