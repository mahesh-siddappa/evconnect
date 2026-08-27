import React, { useState } from 'react';
import { ActiveBooking } from '../types';

interface UpcomingSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: ActiveBooking;
  onCancelSession: () => void;
}

export const UpcomingSessionModal: React.FC<UpcomingSessionModalProps> = ({
  isOpen,
  onClose,
  booking,
  onCancelSession
}) => {
  const [showCancelConfirmation, setShowCancelConfirmation] = useState(false);
  const [cancelReason, setCancelReason] = useState('Change of travel plans');
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelConfirmed, setCancelConfirmed] = useState(false);

  if (!isOpen) return null;

  // Dynamic pricing calculation based on active booking
  const ratePerKwh = booking.ratePerKwh || 18.50;
  const estimatedKwh = 40;
  const energyCharge = ratePerKwh * estimatedKwh;
  const baseReservationFee = 50.00;
  const gridSurcharge = 25.00;
  const subtotal = energyCharge + baseReservationFee + gridSurcharge;
  const gstTax = subtotal * 0.18; // 18% GST in India
  const totalAmount = subtotal + gstTax;

  const handleConfirmCancel = () => {
    setIsCancelling(true);
    setTimeout(() => {
      onCancelSession();
      setCancelConfirmed(true);
      setIsCancelling(false);
      setShowCancelConfirmation(false);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-2xl md:w-2/3 max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-[#bccbb9]/30 flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex justify-between items-start mb-6 pb-4 border-b border-[#bccbb9]/20">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-[#006e2f] shadow-xs shrink-0">
                <span className="material-symbols-outlined text-[26px]">
                  {showCancelConfirmation ? 'event_busy' : 'receipt_long'}
                </span>
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-xl sm:text-2xl text-[#0b1c30]">
                    {showCancelConfirmation ? 'Cancel Booking' : 'Booking Details'}
                  </h3>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      booking.status === 'cancelled' || cancelConfirmed
                        ? 'bg-red-100 text-red-700'
                        : 'bg-emerald-100 text-[#004b1e]'
                    }`}
                  >
                    {booking.status === 'cancelled' || cancelConfirmed ? 'CANCELLED' : 'CONFIRMED'}
                  </span>
                </div>
                <p className="text-xs text-[#545f73] mt-0.5">
                  Booking ID: #{booking.id || 'EV-884219'} • Auto-CheckIn Ready
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              id="close-upcoming-session-top-btn"
              className="w-9 h-9 rounded-full bg-[#eff4ff] hover:bg-[#dce9ff] flex items-center justify-center text-[#545f73] hover:text-[#0b1c30] transition-colors cursor-pointer shrink-0"
              aria-label="Close"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          </div>

          {!showCancelConfirmation ? (
            <>
              {/* Station & Reservation Info */}
              <div className="bg-[#eff4ff] rounded-2xl p-5 mb-5 border border-[#d3e4fe]">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-bold text-base sm:text-lg text-[#0b1c30]">{booking.stationName}</h4>
                    <p className="text-xs text-[#545f73] flex items-center gap-1 mt-1">
                      <span className="material-symbols-outlined text-[16px] text-[#006e2f]">location_on</span>
                      {booking.stationAddress}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3 pt-3 border-t border-[#d3e4fe]/80 text-xs">
                  <div>
                    <span className="text-[#545f73] block text-[10px] uppercase font-bold tracking-wider">
                      Scheduled Slot
                    </span>
                    <span className="font-semibold text-[#0b1c30] text-xs sm:text-sm">{booking.date}</span>
                  </div>
                  <div>
                    <span className="text-[#545f73] block text-[10px] uppercase font-bold tracking-wider">
                      Connector
                    </span>
                    <span className="font-semibold text-[#0b1c30] text-xs sm:text-sm">{booking.connector || 'CCS2 DC Fast'}</span>
                  </div>
                  <div>
                    <span className="text-[#545f73] block text-[10px] uppercase font-bold tracking-wider">
                      Power Output
                    </span>
                    <span className="font-semibold text-[#006e2f] text-xs sm:text-sm">{booking.power || '60 kW'}</span>
                  </div>
                </div>
              </div>

              {/* Billing & Payment Breakdown in INR */}
              <div className="mb-6">
                <h4 className="text-xs font-bold text-[#545f73] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-[#006e2f]">payments</span>
                  Estimated Payment Breakdown (INR ₹)
                </h4>

                <div className="bg-[#f8f9ff] rounded-2xl p-5 border border-[#bccbb9]/30 space-y-3 text-xs sm:text-sm">
                  <div className="flex justify-between items-center text-[#545f73]">
                    <span>Base Connection & Bay Reservation</span>
                    <span className="font-medium text-[#0b1c30]">₹{baseReservationFee.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between items-center text-[#545f73]">
                    <span>Energy Charge (Est. {estimatedKwh} kWh @ ₹{ratePerKwh.toFixed(2)}/kWh)</span>
                    <span className="font-medium text-[#0b1c30]">₹{energyCharge.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between items-center text-[#545f73]">
                    <span>Grid Load Balancing & Surcharge</span>
                    <span className="font-medium text-[#0b1c30]">₹{gridSurcharge.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between items-center text-[#545f73]">
                    <span>GST (18% Government Tariff Tax)</span>
                    <span className="font-medium text-[#0b1c30]">₹{gstTax.toFixed(2)}</span>
                  </div>

                  <div className="pt-3 border-t border-[#bccbb9]/30 flex justify-between items-center text-sm sm:text-base font-bold">
                    <span className="text-[#0b1c30]">Total Payable</span>
                    <span className="text-[#006e2f] text-xl font-extrabold">₹{totalAmount.toFixed(2)}</span>
                  </div>
                </div>

                <p className="text-[11px] text-[#545f73] mt-2 italic text-right">
                  *Final amount is metered based on actual energy delivered at disconnection.
                </p>
              </div>

              {/* Cancellation Notice if already cancelled */}
              {(booking.status === 'cancelled' || cancelConfirmed) && (
                <div className="p-4 bg-red-50 rounded-2xl border border-red-200 text-xs sm:text-sm text-red-800 mb-4 flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[20px] shrink-0 text-red-600">info</span>
                  <div>
                    <span className="font-bold block">Charging Slot Cancelled</span>
                    <span>This charging slot has been released. 100% full refund of pre-authorization hold will reflect in your bank account.</span>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Cancel Confirmation View (Spacious, Unclipped options and refund summary) */
            <div className="space-y-5 mb-6">
              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs sm:text-sm text-amber-900 flex items-start gap-3">
                <span className="material-symbols-outlined text-[22px] text-amber-600 shrink-0">warning</span>
                <div>
                  <span className="font-bold block text-sm">Are you sure you want to cancel this booking?</span>
                  <p className="text-xs text-amber-800 mt-1">
                    Your reserved slot at <strong>{booking.stationName}</strong> will be immediately opened to other EV drivers.
                  </p>
                </div>
              </div>

              {/* Reason Selector */}
              <div>
                <label className="block text-xs font-bold text-[#545f73] uppercase tracking-wider mb-2">
                  Reason for Cancellation
                </label>
                <div className="space-y-2">
                  {[
                    'Change of travel plans',
                    'Battery charged sufficiently elsewhere',
                    'Found a closer or faster charging station',
                    'Other / Personal reason'
                  ].map(reason => (
                    <label
                      key={reason}
                      className={`flex items-center gap-3 p-3 rounded-xl border text-xs sm:text-sm cursor-pointer transition-all ${
                        cancelReason === reason
                          ? 'bg-[#eff4ff] border-[#006e2f] text-[#0b1c30] font-semibold'
                          : 'bg-[#f8f9ff] border-[#bccbb9]/30 text-[#545f73] hover:bg-[#eff4ff]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="cancelReason"
                        value={reason}
                        checked={cancelReason === reason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        className="accent-[#006e2f] w-4 h-4"
                      />
                      <span>{reason}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Refund Notice */}
              <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-100 text-xs flex items-center justify-between">
                <span className="text-[#004b1e] font-semibold">Instant Refund Eligibility:</span>
                <span className="font-bold text-[#006e2f]">100% Full Refund (₹0 Penalty)</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-[#bccbb9]/20 flex flex-col-reverse sm:flex-row justify-between items-center gap-3">
          {!showCancelConfirmation ? (
            <>
              {booking.status !== 'cancelled' && !cancelConfirmed ? (
                <button
                  onClick={() => setShowCancelConfirmation(true)}
                  id="cancel-upcoming-session-btn"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-full border border-red-300 text-red-700 hover:bg-red-50 font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">cancel</span>
                  Cancel Session
                </button>
              ) : (
                <span className="text-xs font-bold text-red-600">Slot Released</span>
              )}

              <button
                onClick={onClose}
                id="close-upcoming-session-bottom-btn"
                className="w-full sm:w-auto px-8 py-2.5 bg-[#006e2f] hover:bg-[#005223] text-white font-bold rounded-full transition-all text-xs sm:text-sm shadow-xs cursor-pointer"
              >
                Close
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setShowCancelConfirmation(false)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-full border border-[#bccbb9]/40 text-[#545f73] hover:bg-gray-100 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                Keep My Booking
              </button>

              <button
                onClick={handleConfirmCancel}
                disabled={isCancelling}
                id="confirm-cancel-booking-btn"
                className="w-full sm:w-auto px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-full transition-all text-xs sm:text-sm shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isCancelling ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Processing...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">cancel</span>
                    Confirm Cancellation
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
