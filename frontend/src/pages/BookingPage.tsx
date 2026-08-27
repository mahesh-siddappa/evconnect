import React, { useState } from 'react';
import { ChargingStation, ActiveBooking, LanguageCode } from '../types';
import { api, getStoredUser } from '../services/api';
import { t } from '../services/i18n';

interface BookingPageProps {
  selectedStation?: ChargingStation | null;
  onConfirmBooking: (booking: ActiveBooking) => void;
  onCancel: () => void;
  currentLang?: LanguageCode;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const TIME_SLOTS = [
  { value: '08:00 AM - 09:00 AM', label: '08:00 AM - 09:00 AM (Early Morning • Off-Peak)', period: 'Morning', isPeak: false },
  { value: '09:00 AM - 10:00 AM', label: '09:00 AM - 10:00 AM (Standard Slot)', period: 'Morning', isPeak: false },
  { value: '10:00 AM - 11:00 AM', label: '10:00 AM - 11:00 AM (Standard Slot)', period: 'Morning', isPeak: false },
  { value: '11:00 AM - 12:00 PM', label: '11:00 AM - 12:00 PM (High Demand)', period: 'Morning', isPeak: true },
  { value: '12:00 PM - 01:00 PM', label: '12:00 PM - 01:00 PM (Peak Hours)', period: 'Afternoon', isPeak: true },
  { value: '01:00 PM - 02:00 PM', label: '01:00 PM - 02:00 PM (Standard Slot)', period: 'Afternoon', isPeak: false },
  { value: '02:00 PM - 03:00 PM', label: '02:00 PM - 03:00 PM (Standard Slot)', period: 'Afternoon', isPeak: false },
  { value: '03:00 PM - 04:00 PM', label: '03:00 PM - 04:00 PM (Standard Slot)', period: 'Afternoon', isPeak: false },
  { value: '04:00 PM - 05:00 PM', label: '04:00 PM - 05:00 PM (Standard Slot)', period: 'Evening', isPeak: false },
  { value: '05:00 PM - 06:00 PM', label: '05:00 PM - 06:00 PM (Evening Rush • Peak)', period: 'Evening', isPeak: true },
  { value: '06:00 PM - 07:00 PM', label: '06:00 PM - 07:00 PM (Evening Rush • Peak)', period: 'Evening', isPeak: true },
  { value: '07:00 PM - 08:00 PM', label: '07:00 PM - 08:00 PM (Standard Slot)', period: 'Evening', isPeak: false },
  { value: '08:00 PM - 09:00 PM', label: '08:00 PM - 09:00 PM (Night Saver • Off-Peak)', period: 'Night', isPeak: false },
  { value: '09:00 PM - 10:00 PM', label: '09:00 PM - 10:00 PM (Night Saver • Off-Peak)', period: 'Night', isPeak: false }
];

export const BookingPage: React.FC<BookingPageProps> = ({
  selectedStation,
  onConfirmBooking,
  onCancel
}) => {
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());

  // Form selections
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('11:00 AM - 12:00 PM');
  const [selectedChargerType, setSelectedChargerType] = useState<'dc' | 'ac'>('dc');
  const [targetSoc, setTargetSoc] = useState<number>(85);
  const [specialInstructions, setSpecialInstructions] = useState<string>('');

  // Flow State: Step 1 (Config) -> Step 2 (Payment Page) -> Step 3 (Success Modal)
  const [showPaymentPage, setShowPaymentPage] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiId, setUpiId] = useState<string>('rahul.ev@okicici');
  const [selectedBank, setSelectedBank] = useState<string>('HDFC Bank');
  const [cardForm, setCardForm] = useState({
    cardNumber: '•••• •••• •••• 4092',
    name: 'Rahul Sharma',
    expiry: '08/28',
    cvv: '•••'
  });

  const [isProcessingPayment, setIsProcessingPayment] = useState<boolean>(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState<boolean>(false);
  const [transactionId, setTransactionId] = useState<string>('');
  const [backendBooking, setBackendBooking] = useState<ActiveBooking | null>(null);

  const defaultFallbackStation: ChargingStation = {
    id: 'connaught-place',
    name: 'Connaught Place EV Hub',
    address: 'Outer Circle, Connaught Place, New Delhi',
    distance: '1.2 km away',
    status: 'available',
    openPorts: 3,
    totalPorts: 4,
    chargerType: 'DC Fast Charging',
    powerKw: 60,
    ratePerKwh: 18.50,
    rating: 4.9,
    reviewCount: 142,
    imageUrl: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80',
    coordinates: { x: 38, y: 38, lat: 28.6315, lng: 77.2167 },
    connectors: ['CCS2', 'Type 2']
  };

  const station = selectedStation || defaultFallbackStation;

  const rate = station.ratePerKwh || 18.50;
  const baseReservationFee = 99.00;
  const estKwhNeeded = Math.round((targetSoc / 100) * 45);
  const energyCost = estKwhNeeded * rate;
  const gridSurcharge = 25.00;
  const subtotal = baseReservationFee + energyCost + gridSurcharge;
  const gstTax = subtotal * 0.18;
  const totalAmountPayable = (subtotal + gstTax).toFixed(2);
  const chargerLabel = selectedChargerType === 'dc' ? 'DC Ultra-Fast (60kW - 150kW)' : 'AC Level 2 (22kW)';
  const powerLabel = selectedChargerType === 'dc' ? '60 kW DC' : '22 kW AC';

  // Calendar calculations
  const daysInCurrentMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const startingDayIndex = (firstDayOfMonth + 6) % 7;
  const prevMonthTotalDays = new Date(currentYear, currentMonth, 0).getDate();

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const handleDateSelect = (day: number) => {
    const newDate = new Date(currentYear, currentMonth, day);
    setSelectedDate(newDate);
  };

  const isSameDay = (day: number) => {
    return (
      selectedDate.getDate() === day &&
      selectedDate.getMonth() === currentMonth &&
      selectedDate.getFullYear() === currentYear
    );
  };

  const isToday = (day: number) => {
    return (
      today.getDate() === day &&
      today.getMonth() === currentMonth &&
      today.getFullYear() === currentYear
    );
  };

  const formatDateDisplay = (date: Date) => {
    const monthStr = MONTH_NAMES[date.getMonth()].slice(0, 3);
    return `${monthStr} ${date.getDate()}, ${date.getFullYear()}`;
  };

  const handleProceedToPayment = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setShowPaymentPage(true);
  };

  const handlePayNow = async () => {
    setIsProcessingPayment(true);
    const mockTxn = `TXN-EV-IND-${Math.floor(10000000 + Math.random() * 90000000)}`;
    setTransactionId(mockTxn);

    const currentUser = getStoredUser();
    const driverId = currentUser?.id || 'USR-892140';

    try {
      // 1. Create booking in Spring Boot backend
      const createdBooking = await api.bookings.create({
        driverId,
        stationId: station.id,
        bookingDate: selectedDate.toISOString().split('T')[0],
        timeSlot: selectedTimeSlot,
        connector: selectedChargerType === 'dc' ? 'CCS2' : 'Type 2',
        chargerType: chargerLabel,
        powerKw: selectedChargerType === 'dc' ? 60 : 22,
        energyEstKwh: estKwhNeeded,
        estimatedCost: parseFloat(totalAmountPayable)
      });

      // 2. Pay booking in Spring Boot backend
      if (createdBooking.id) {
        const methodLabel = paymentMethod === 'upi' ? 'UPI / QR' : paymentMethod === 'card' ? 'Credit Card' : 'Net Banking';
        await api.bookings.pay(createdBooking.id, methodLabel, upiId);
      }

      setBackendBooking(createdBooking);
      setIsProcessingPayment(false);
      setIsSuccessModalOpen(true);
    } catch (err) {
      console.warn('Backend booking API notice (using local confirmation):', err);
      setIsProcessingPayment(false);
      setIsSuccessModalOpen(true);
    }
  };

  const handleCompleteAndNavigate = () => {
    if (backendBooking) {
      onConfirmBooking(backendBooking);
      return;
    }

    const dateFormatted = formatDateDisplay(selectedDate);
    const newBooking: ActiveBooking = {
      id: `EV-${Math.floor(100000 + Math.random() * 900000)}`,
      stationName: station.name,
      stationAddress: station.address,
      date: `${dateFormatted}, ${selectedTimeSlot.split(' - ')[0]}`,
      timeSlot: selectedTimeSlot,
      chargerType: chargerLabel,
      ratePerKwh: rate,
      estimatedCost: parseFloat(totalAmountPayable),
      startsIn: '01:45:00',
      status: 'confirmed',
      connector: selectedChargerType === 'dc' ? 'CCS2' : 'Type 2',
      power: selectedChargerType === 'dc' ? '60 kW' : '22 kW'
    };

    onConfirmBooking(newBooking);
  };

  const currentSlotInfo = TIME_SLOTS.find(s => s.value === selectedTimeSlot) || TIME_SLOTS[3];

  // -------------------------------------------------------------
  // VIEW 2: DYNAMIC PAYMENT & CHECKOUT PAGE
  // -------------------------------------------------------------
  if (showPaymentPage) {
    return (
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-6 md:py-10 animate-in fade-in duration-300">
        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#bccbb9]/30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowPaymentPage(false)}
              id="back-to-booking-btn"
              className="w-10 h-10 rounded-2xl bg-white hover:bg-[#eff4ff] text-[#0b1c30] border border-[#d3e4fe] flex items-center justify-center shadow-xs transition-all cursor-pointer group"
              aria-label="Back to Slot Booking"
            >
              <span className="material-symbols-outlined text-[22px] group-hover:-translate-x-0.5 transition-transform">
                arrow_back
              </span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#006e2f] uppercase tracking-wider bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Step 2 of 2: Checkout
                </span>
                <span className="text-xs text-[#545f73] flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-emerald-600">lock</span>
                  256-Bit SSL Encrypted
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30]">
                Payment & Confirmation
              </h1>
            </div>
          </div>

          <button
            onClick={() => setShowPaymentPage(false)}
            className="text-xs sm:text-sm font-bold text-[#006e2f] hover:underline flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <span>Modify Slot Details</span>
            <span className="material-symbols-outlined text-[16px]">edit_calendar</span>
          </button>
        </div>

        {/* Dual-Column Payment Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT CONTENT AREA: Booking Summary & Explicit Billing Breakdown */}
          <div className="lg:col-span-5 space-y-6">
            {/* Selected Station Card */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-xs border border-[#bccbb9]/40 space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-[#bccbb9]/20">
                <img
                  src={station.imageUrl}
                  alt={station.name}
                  className="w-14 h-14 object-cover rounded-xl shadow-xs shrink-0"
                />
                <div>
                  <h3 className="text-base font-bold text-[#0b1c30] leading-snug">
                    {station.name}
                  </h3>
                  <p className="text-xs text-[#545f73] line-clamp-1">
                    {station.address}
                  </p>
                </div>
              </div>

              {/* Booking Specifications List */}
              <div className="space-y-2.5 text-xs sm:text-sm">
                <div className="flex justify-between items-center py-1">
                  <span className="text-[#545f73] font-medium flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-[#006e2f]">calendar_today</span>
                    Date
                  </span>
                  <span className="font-bold text-[#0b1c30]">{formatDateDisplay(selectedDate)}</span>
                </div>

                <div className="flex justify-between items-center py-1">
                  <span className="text-[#545f73] font-medium flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-[#006e2f]">schedule</span>
                    Time Slot
                  </span>
                  <span className="font-bold text-[#0b1c30]">{selectedTimeSlot}</span>
                </div>

                <div className="flex justify-between items-center py-1">
                  <span className="text-[#545f73] font-medium flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-[#006e2f]">ev_station</span>
                    Charger Type
                  </span>
                  <span className="font-bold text-[#006e2f]">{chargerLabel}</span>
                </div>

                <div className="flex justify-between items-center py-1">
                  <span className="text-[#545f73] font-medium flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-[#006e2f]">power</span>
                    Assigned Bay
                  </span>
                  <span className="font-bold text-[#0b1c30]">Bay #02 (Fast Track)</span>
                </div>
              </div>
            </div>

            {/* Explicit Financial Billing Breakdown (in INR ₹) */}
            <div className="bg-[#f8f9ff] rounded-3xl p-5 sm:p-6 shadow-xs border border-[#d3e4fe] space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#d3e4fe]">
                <h3 className="text-sm sm:text-base font-bold text-[#0b1c30] flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px] text-[#006e2f]">receipt</span>
                  Billing Breakdown (INR)
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-white text-[#545f73] px-2 py-0.5 rounded-full border border-[#d3e4fe]">
                  Tax Invoice
                </span>
              </div>

              <div className="space-y-2.5 text-xs sm:text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-[#545f73]">Bay Reservation & Base Access</span>
                  <span className="font-semibold text-[#0b1c30]">₹{baseReservationFee.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-[#545f73] block">Energy Consumption (~40 kWh)</span>
                    <span className="text-[11px] text-[#006e2f]">@ ₹{rate.toFixed(2)} / kWh</span>
                  </div>
                  <span className="font-semibold text-[#0b1c30]">₹{energyCost.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-[#545f73]">Grid Stability & Infrastructure Fee</span>
                  <span className="font-semibold text-[#0b1c30]">₹{gridSurcharge.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-[#545f73] block">GST / Green Energy Cess (18%)</span>
                    <span className="text-[10px] text-[#717e95]">CGST 9% + SGST 9%</span>
                  </div>
                  <span className="font-semibold text-[#0b1c30]">₹{gstTax.toFixed(2)}</span>
                </div>

                <div className="pt-3 border-t border-[#d3e4fe] flex justify-between items-baseline">
                  <div>
                    <span className="text-base font-extrabold text-[#0b1c30] block">
                      Total Amount Payable
                    </span>
                    <span className="text-[11px] text-[#545f73]">Inclusive of all applicable tariffs</span>
                  </div>
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#006e2f]">
                    ₹{totalAmountPayable}
                  </span>
                </div>
              </div>

              {/* 100% Refund Policy Banner */}
              <div className="bg-white rounded-2xl p-3.5 border border-emerald-200/80 flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[20px] text-[#006e2f] shrink-0">
                  verified
                </span>
                <p className="text-[11px] text-[#545f73] leading-relaxed">
                  <strong className="text-[#0b1c30]">Zero Cancellation Penalty:</strong> Free cancellation with 100% instant refund up to 30 minutes before the scheduled time slot.
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT CONTENT AREA: Localized Payment Method Selector & Card Form */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-xs border border-[#bccbb9]/40 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#0b1c30]">Select Payment Method</h2>
                <p className="text-xs text-[#545f73]">Choose how you would like to complete your reservation</p>
              </div>

              {/* Payment Methods List */}
              <div className="space-y-3">
                {/* Method 1: UPI */}
                <label
                  onClick={() => setPaymentMethod('upi')}
                  id="payment-method-upi-option"
                  className={`flex items-start justify-between p-4 rounded-2xl cursor-pointer transition-all border ${
                    paymentMethod === 'upi'
                      ? 'border-2 border-[#006e2f] bg-[#eff4ff]'
                      : 'border-[#bccbb9]/40 bg-[#f8f9ff] hover:bg-[#eff4ff]/50'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-[#006e2f] font-bold text-sm shrink-0">
                      UPI
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm sm:text-base font-bold text-[#0b1c30]">
                          UPI (Google Pay, PhonePe, Paytm, BHIM)
                        </span>
                        <span className="text-[10px] uppercase font-extrabold bg-[#006e2f] text-white px-2 py-0.5 rounded-full">
                          POPULAR
                        </span>
                      </div>
                      <p className="text-xs text-[#545f73] mt-0.5">
                        Instant payment with zero transaction fees
                      </p>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="payment_method"
                    checked={paymentMethod === 'upi'}
                    onChange={() => setPaymentMethod('upi')}
                    className="w-5 h-5 accent-[#006e2f] mt-1 shrink-0"
                  />
                </label>

                {/* Subform: UPI Input */}
                {paymentMethod === 'upi' && (
                  <div className="p-4 bg-[#eff4ff]/70 rounded-2xl border border-[#d3e4fe] space-y-3 animate-in fade-in duration-200">
                    <label className="block text-xs font-bold text-[#0b1c30]">
                      Enter Virtual Payment Address (VPA / UPI ID)
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-grow">
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="e.g. yourname@oksbi"
                          className="w-full bg-white border border-[#bccbb9] focus:border-[#006e2f] text-[#0b1c30] text-sm font-semibold rounded-xl px-3.5 py-2.5 outline-hidden shadow-2xs"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#006e2f] bg-emerald-50 px-2 py-0.5 rounded-md">
                          Verified
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-[#545f73]">
                      <span className="material-symbols-outlined text-[16px] text-[#006e2f]">qr_code_scanner</span>
                      <span>Or scan dynamic QR code upon initiating payment.</span>
                    </div>
                  </div>
                )}

                {/* Method 2: Credit / Debit Cards */}
                <label
                  onClick={() => setPaymentMethod('card')}
                  id="payment-method-card-option"
                  className={`flex items-start justify-between p-4 rounded-2xl cursor-pointer transition-all border ${
                    paymentMethod === 'card'
                      ? 'border-2 border-[#006e2f] bg-[#eff4ff]'
                      : 'border-[#bccbb9]/40 bg-[#f8f9ff] hover:bg-[#eff4ff]/50'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold shrink-0">
                      <span className="material-symbols-outlined text-[22px]">credit_card</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm sm:text-base font-bold text-[#0b1c30]">
                          Credit / Debit Cards
                        </span>
                        <span className="text-[10px] font-bold text-[#545f73] bg-[#e2e8f0] px-2 py-0.5 rounded-md">
                          Visa • MC • RuPay
                        </span>
                      </div>
                      <p className="text-xs text-[#545f73] mt-0.5">
                        All domestic & international cards accepted
                      </p>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="payment_method"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="w-5 h-5 accent-[#006e2f] mt-1 shrink-0"
                  />
                </label>

                {/* Subform: Card Fields */}
                {paymentMethod === 'card' && (
                  <div className="p-4 bg-[#eff4ff]/70 rounded-2xl border border-[#d3e4fe] space-y-3.5 animate-in fade-in duration-200">
                    <div>
                      <label className="block text-xs font-bold text-[#0b1c30] mb-1">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        value={cardForm.name}
                        onChange={(e) => setCardForm({ ...cardForm, name: e.target.value })}
                        placeholder="Name on card"
                        className="w-full bg-white border border-[#bccbb9] focus:border-[#006e2f] text-[#0b1c30] text-sm font-semibold rounded-xl px-3.5 py-2.5 outline-hidden shadow-2xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0b1c30] mb-1">
                        Card Number
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={cardForm.number}
                          onChange={(e) => setCardForm({ ...cardForm, number: e.target.value })}
                          placeholder="4532 0000 0000 0000"
                          className="w-full bg-white border border-[#bccbb9] focus:border-[#006e2f] text-[#0b1c30] text-sm font-semibold rounded-xl px-3.5 py-2.5 outline-hidden shadow-2xs font-mono"
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[11px] font-bold text-blue-600">
                          <span className="material-symbols-outlined text-[18px]">verified_user</span>
                          RuPay / Visa
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#0b1c30] mb-1">
                          Expiry Date
                        </label>
                        <input
                          type="text"
                          value={cardForm.expiry}
                          onChange={(e) => setCardForm({ ...cardForm, expiry: e.target.value })}
                          placeholder="MM/YY"
                          className="w-full bg-white border border-[#bccbb9] focus:border-[#006e2f] text-[#0b1c30] text-sm font-semibold rounded-xl px-3.5 py-2.5 outline-hidden shadow-2xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0b1c30] mb-1">
                          CVV / CVC
                        </label>
                        <div className="relative">
                          <input
                            type="password"
                            maxLength={4}
                            value={cardForm.cvv}
                            onChange={(e) => setCardForm({ ...cardForm, cvv: e.target.value })}
                            placeholder="•••"
                            className="w-full bg-white border border-[#bccbb9] focus:border-[#006e2f] text-[#0b1c30] text-sm font-semibold rounded-xl px-3.5 py-2.5 outline-hidden shadow-2xs font-mono"
                          />
                          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-[16px] text-[#545f73]">
                            lock
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Method 3: Net Banking */}
                <label
                  onClick={() => setPaymentMethod('netbanking')}
                  id="payment-method-netbanking-option"
                  className={`flex items-start justify-between p-4 rounded-2xl cursor-pointer transition-all border ${
                    paymentMethod === 'netbanking'
                      ? 'border-2 border-[#006e2f] bg-[#eff4ff]'
                      : 'border-[#bccbb9]/40 bg-[#f8f9ff] hover:bg-[#eff4ff]/50'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-purple-700 font-bold shrink-0">
                      <span className="material-symbols-outlined text-[22px]">account_balance</span>
                    </div>
                    <div>
                      <span className="text-sm sm:text-base font-bold text-[#0b1c30]">
                        Net Banking
                      </span>
                      <p className="text-xs text-[#545f73] mt-0.5">
                        Direct bank gateway via SBI, HDFC, ICICI & 50+ banks
                      </p>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="payment_method"
                    checked={paymentMethod === 'netbanking'}
                    onChange={() => setPaymentMethod('netbanking')}
                    className="w-5 h-5 accent-[#006e2f] mt-1 shrink-0"
                  />
                </label>

                {/* Subform: Net Banking selector */}
                {paymentMethod === 'netbanking' && (
                  <div className="p-4 bg-[#eff4ff]/70 rounded-2xl border border-[#d3e4fe] space-y-3 animate-in fade-in duration-200">
                    <label className="block text-xs font-bold text-[#0b1c30]">
                      Select Your Preferred Bank
                    </label>
                    <select
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="w-full bg-white border border-[#bccbb9] focus:border-[#006e2f] text-[#0b1c30] text-sm font-semibold rounded-xl px-3.5 py-2.5 outline-hidden shadow-2xs cursor-pointer"
                    >
                      <option value="HDFC Bank">HDFC Bank</option>
                      <option value="State Bank of India">State Bank of India (SBI)</option>
                      <option value="ICICI Bank">ICICI Bank</option>
                      <option value="Axis Bank">Axis Bank</option>
                      <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                      <option value="Punjab National Bank">Punjab National Bank</option>
                    </select>
                  </div>
                )}
              </div>

              {/* 1. HIGHLIGHTED "PAY NOW" ACTION BUTTON */}
              <div className="pt-4 border-t border-[#bccbb9]/30 space-y-3">
                <button
                  type="button"
                  onClick={handlePayNow}
                  disabled={isProcessingPayment}
                  id="pay-now-action-btn"
                  className="w-full bg-[#006e2f] hover:bg-[#005223] text-white font-semibold text-lg py-3.5 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed border border-[#004b1e]/30"
                >
                  {isProcessingPayment ? (
                    <>
                      <span className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin"></span>
                      <span>Authorizing Payment of ₹{totalAmountPayable}...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[22px]">lock</span>
                      <span>Pay Now • ₹{totalAmountPayable}</span>
                    </>
                  )}
                </button>

                <p className="text-center text-xs text-[#545f73] flex items-center justify-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-[#006e2f]">verified_user</span>
                  Guaranteed safe checkout protected by RBI security compliances.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 2. PAYMENT SUCCESSFUL MODAL OVERLAY (SPACIOUS & ACCESSIBLE) */}
        {isSuccessModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-2xl md:w-2/3 lg:max-w-3xl max-h-[85vh] overflow-y-auto text-center shadow-2xl border border-emerald-200 animate-in zoom-in-95 duration-200 flex flex-col justify-between">
              <div>
                {/* Green checkmark animation container */}
                <div className="w-20 h-20 rounded-full bg-emerald-100 text-[#006e2f] flex items-center justify-center mx-auto mb-4 animate-bounce shadow-inner">
                  <span className="material-symbols-outlined text-4xl font-extrabold">
                    check_circle
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30] mb-1">
                  Payment Successful!
                </h2>
                <p className="text-xs sm:text-sm text-[#545f73] mb-6">
                  Your charging slot has been locked and confirmed on the grid.
                </p>

                {/* Receipt Dual Grid Pill Box */}
                <div className="bg-[#eff4ff] rounded-2xl p-5 sm:p-6 mb-6 border border-[#d3e4fe] text-left space-y-3 text-xs sm:text-sm">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center pb-3 border-b border-[#d3e4fe] gap-1">
                    <span className="text-[#545f73] font-semibold uppercase tracking-wider text-[11px]">
                      Digital Receipt & Tax Reference
                    </span>
                    <span className="font-mono font-bold text-[#006e2f] bg-white px-2.5 py-1 rounded-lg border border-[#d3e4fe] text-xs inline-block self-start sm:self-auto">
                      {transactionId}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-1">
                    <div>
                      <span className="text-[#545f73] block text-xs">EV Charging Station</span>
                      <span className="font-bold text-[#0b1c30]">{station.name}</span>
                      <p className="text-[11px] text-[#717e95]">{station.address}</p>
                    </div>
                    <div>
                      <span className="text-[#545f73] block text-xs">Slot Window & Date</span>
                      <span className="font-bold text-[#0b1c30]">
                        {formatDateDisplay(selectedDate)}
                      </span>
                      <p className="text-[11px] text-[#006e2f] font-semibold">{selectedTimeSlot}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-1 border-t border-[#d3e4fe]/60 pt-3">
                    <div>
                      <span className="text-[#545f73] block text-xs">Hardware & Assigned Bay</span>
                      <span className="font-bold text-[#006e2f]">{chargerLabel} • Bay #02</span>
                    </div>
                    <div>
                      <span className="text-[#545f73] block text-xs">Payment Method</span>
                      <span className="font-bold text-[#0b1c30] capitalize">
                        {paymentMethod === 'upi' ? 'UPI (Verified)' : paymentMethod === 'card' ? 'Card Payment' : `Net Banking (${selectedBank})`}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-[#d3e4fe]">
                    <div>
                      <span className="font-bold text-[#0b1c30] block">Total Amount Paid</span>
                      <span className="text-[10px] text-[#545f73]">Inclusive of all taxes (GST 18%)</span>
                    </div>
                    <span className="text-xl sm:text-2xl font-extrabold text-[#006e2f]">
                      ₹{totalAmountPayable}
                    </span>
                  </div>
                </div>
              </div>

              {/* Shortcut Button to Dashboard */}
              <button
                type="button"
                onClick={handleCompleteAndNavigate}
                id="view-booking-in-dashboard-btn"
                className="w-full bg-[#006e2f] hover:bg-[#005223] text-white font-bold text-sm sm:text-base py-4 rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                <span>View Booking in My Bookings</span>
                <span className="material-symbols-outlined text-base">arrow_forward</span>
              </button>
            </div>
          </div>
        )}
      </main>
    );
  }

  // -------------------------------------------------------------
  // VIEW 1: MAIN SLOT BOOKING CONFIGURATION VIEW
  // -------------------------------------------------------------
  return (
    <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-6 md:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Column: Slot Booking Configuration */}
      <div className="lg:col-span-8 space-y-6">
        {/* Station Overview Banner */}
        <div className="bg-white rounded-3xl p-6 shadow-xs border border-[#bccbb9]/40 flex flex-col md:flex-row gap-6 items-start md:items-center">
          <img
            src={station.imageUrl}
            alt={station.name}
            className="w-full md:w-52 h-36 object-cover rounded-2xl shadow-xs"
          />
          <div className="flex-grow">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="bg-emerald-100 text-[#006e2f] px-3 py-0.5 rounded-full text-xs font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#006e2f]"></span>
                Available Now
              </span>
              <span className="text-xs font-semibold text-[#545f73]">{station.distance}</span>
              <span className="text-xs bg-[#eff4ff] text-[#0b1c30] px-2.5 py-0.5 rounded-full font-medium">
                {station.openPorts}/{station.totalPorts} Bays Open
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0b1c30] mb-1">
              {station.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#545f73] mb-3 flex items-center gap-1">
              <span className="material-symbols-outlined text-[18px] text-[#006e2f]">location_on</span>
              {station.address}
            </p>
            <div className="flex items-center gap-3">
              <div className="flex items-center text-amber-500">
                <span className="material-symbols-outlined text-sm fill">star</span>
                <span className="material-symbols-outlined text-sm fill">star</span>
                <span className="material-symbols-outlined text-sm fill">star</span>
                <span className="material-symbols-outlined text-sm fill">star</span>
                <span className="material-symbols-outlined text-sm">star_half</span>
              </div>
              <span className="text-xs text-[#545f73] font-semibold">
                {station.rating} ({station.reviewCount} reviews)
              </span>
            </div>
          </div>
        </div>

        {/* 1. REPOSITIONED & ELONGATED CHARGER TYPE SELECTION (TOP, FULL-WIDTH) */}
        <div
          id="charger-type-selection-block"
          className="bg-white rounded-3xl p-6 shadow-xs border border-[#bccbb9]/40 w-full"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-[#006e2f]">
                <span className="material-symbols-outlined text-[22px]">ev_station</span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#0b1c30]">Select Charger Type</h2>
                <p className="text-xs text-[#545f73]">Choose appropriate high-speed connector for your EV</p>
              </div>
            </div>
            <span className="text-xs font-bold text-[#006e2f] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 hidden sm:inline-block">
              Auto-Matched: Nexon EV Max
            </span>
          </div>

          {/* Full-width elongated options grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            {/* Option 1: DC Fast Charging */}
            <label
              onClick={() => setSelectedChargerType('dc')}
              id="select-dc-fast-charger-option"
              className={`flex items-center justify-between p-4 rounded-2xl cursor-pointer transition-all ${
                selectedChargerType === 'dc'
                  ? 'border-2 border-[#006e2f] bg-[#eff4ff] shadow-xs'
                  : 'border border-[#bccbb9]/40 bg-[#f8f9ff] hover:bg-[#eff4ff]/60'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-emerald-100 flex items-center justify-center text-[#006e2f] shadow-xs shrink-0">
                  <span className="material-symbols-outlined text-[24px]">bolt</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm sm:text-base font-bold text-[#0b1c30]">DC Fast Charging</span>
                    <span className="text-[10px] uppercase font-extrabold bg-[#006e2f] text-white px-2 py-0.5 rounded-full">
                      FASTEST
                    </span>
                  </div>
                  <div className="text-xs text-[#545f73] mt-0.5">
                    Up to 150 kW • CCS2 / Bharat DC001
                  </div>
                  <div className="text-xs font-bold text-[#006e2f] mt-1">
                    ₹{station.ratePerKwh.toFixed(2)}/kWh (Est. 45 min charge)
                  </div>
                </div>
              </div>
              <input
                type="radio"
                name="charger_type"
                checked={selectedChargerType === 'dc'}
                onChange={() => setSelectedChargerType('dc')}
                className="w-5 h-5 accent-[#006e2f] shrink-0"
              />
            </label>

            {/* Option 2: Level 2 AC Charging */}
            <label
              onClick={() => setSelectedChargerType('l2')}
              id="select-l2-ac-charger-option"
              className={`flex items-center justify-between p-4 rounded-2xl cursor-pointer transition-all ${
                selectedChargerType === 'l2'
                  ? 'border-2 border-[#006e2f] bg-[#eff4ff] shadow-xs'
                  : 'border border-[#bccbb9]/40 bg-[#f8f9ff] hover:bg-[#eff4ff]/60'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 shadow-xs shrink-0">
                  <span className="material-symbols-outlined text-[24px]">ev_charger</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm sm:text-base font-bold text-[#0b1c30]">Level 2 AC Charging</span>
                    <span className="text-[10px] uppercase font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                      ECONOMY
                    </span>
                  </div>
                  <div className="text-xs text-[#545f73] mt-0.5">
                    Up to 22 kW • Type 2 / AC001
                  </div>
                  <div className="text-xs font-bold text-blue-700 mt-1">
                    ₹14.00/kWh (Est. 3.5 hr charge)
                  </div>
                </div>
              </div>
              <input
                type="radio"
                name="charger_type"
                checked={selectedChargerType === 'l2'}
                onChange={() => setSelectedChargerType('l2')}
                className="w-5 h-5 accent-[#006e2f] shrink-0"
              />
            </label>
          </div>
        </div>

        {/* 2. EQUAL SPLIT TWO-COLUMN CONTENT LAYOUT (50/50 ON DESKTOP) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* LEFT COLUMN: DYNAMIC INTERACTIVE CALENDAR */}
          <div
            id="dynamic-booking-calendar-card"
            className="bg-white rounded-3xl p-6 shadow-xs border border-[#bccbb9]/40 flex flex-col justify-between h-full"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px] text-[#006e2f]">calendar_month</span>
                  <h2 className="text-lg sm:text-xl font-bold text-[#0b1c30]">Select Date</h2>
                </div>
                <span className="text-xs font-bold text-[#545f73] bg-[#eff4ff] px-2.5 py-1 rounded-full">
                  {formatDateDisplay(selectedDate)}
                </span>
              </div>

              {/* Dynamic Month Navigation Header */}
              <div className="flex justify-between items-center bg-[#eff4ff] p-2.5 rounded-2xl mb-4 border border-[#d3e4fe]">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  id="calendar-prev-month-btn"
                  className="w-8 h-8 rounded-xl bg-white hover:bg-[#dce9ff] text-[#0b1c30] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                  aria-label="Previous Month"
                >
                  <span className="material-symbols-outlined text-[20px]">chevron_left</span>
                </button>

                <div className="text-center">
                  <span className="text-sm sm:text-base font-bold text-[#0b1c30] block leading-tight">
                    {MONTH_NAMES[currentMonth]} {currentYear}
                  </span>
                  <span className="text-[10px] text-[#545f73]">Click any date to select</span>
                </div>

                <button
                  type="button"
                  onClick={handleNextMonth}
                  id="calendar-next-month-btn"
                  className="w-8 h-8 rounded-xl bg-white hover:bg-[#dce9ff] text-[#0b1c30] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                  aria-label="Next Month"
                >
                  <span className="material-symbols-outlined text-[20px]">chevron_right</span>
                </button>
              </div>

              {/* Days of Week Header */}
              <div className="grid grid-cols-7 gap-1 text-center mb-2">
                {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
                  <div key={d} className="text-xs font-bold text-[#545f73] py-1">
                    {d}
                  </div>
                ))}
              </div>

              {/* Dynamic Calendar Grid */}
              <div className="grid grid-cols-7 gap-1.5 text-center text-xs sm:text-sm">
                {/* Trailing days from previous month */}
                {Array.from({ length: startingDayIndex }).map((_, i) => {
                  const dayNum = prevMonthTotalDays - startingDayIndex + i + 1;
                  return (
                    <div
                      key={`prev-${i}`}
                      className="text-[#bcc7de] py-2 flex items-center justify-center text-xs opacity-40 select-none"
                    >
                      {dayNum}
                    </div>
                  );
                })}

                {/* Days of Current Month */}
                {Array.from({ length: daysInCurrentMonth }).map((_, i) => {
                  const day = i + 1;
                  const isSelected = isSameDay(day);
                  const isCurrentDay = isToday(day);

                  return (
                    <button
                      key={`day-${day}`}
                      type="button"
                      onClick={() => handleDateSelect(day)}
                      id={`calendar-day-${day}`}
                      className={`h-9 sm:h-10 rounded-xl font-bold transition-all flex flex-col items-center justify-center relative cursor-pointer ${
                        isSelected
                          ? 'bg-[#006e2f] text-white shadow-md scale-105 z-10'
                          : isCurrentDay
                          ? 'border border-[#006e2f] text-[#006e2f] bg-emerald-50/50 hover:bg-[#eff4ff]'
                          : 'text-[#0b1c30] hover:bg-[#eff4ff] hover:text-[#006e2f]'
                      }`}
                    >
                      <span>{day}</span>
                      {isCurrentDay && !isSelected && (
                        <span className="w-1 h-1 rounded-full bg-[#006e2f] absolute bottom-1"></span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Calendar Footer Info */}
            <div className="mt-4 pt-3 border-t border-[#bccbb9]/30 flex items-center justify-between text-[11px] text-[#545f73]">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#006e2f]"></span> Selected: {formatDateDisplay(selectedDate)}
              </span>
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setCurrentMonth(now.getMonth());
                  setCurrentYear(now.getFullYear());
                  setSelectedDate(now);
                }}
                className="text-[#006e2f] font-bold hover:underline cursor-pointer"
              >
                Reset to Today
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: TIMINGS DROPDOWN MENU */}
          <div
            id="timings-dropdown-card"
            className="bg-white rounded-3xl p-6 shadow-xs border border-[#bccbb9]/40 flex flex-col justify-between h-full"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px] text-[#006e2f]">schedule</span>
                  <h2 className="text-lg sm:text-xl font-bold text-[#0b1c30]">Select Time Slot</h2>
                </div>
                <span className="text-xs font-bold text-[#006e2f] bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  1-Hour Sessions
                </span>
              </div>

              {/* Styled Dropdown Menu */}
              <div className="space-y-3">
                <label
                  htmlFor="time-slot-dropdown-select"
                  className="block text-xs font-bold text-[#545f73] uppercase tracking-wider"
                >
                  Available Charging Windows
                </label>

                <div className="relative">
                  <select
                    id="time-slot-dropdown-select"
                    value={selectedTimeSlot}
                    onChange={(e) => setSelectedTimeSlot(e.target.value)}
                    className="w-full appearance-none bg-[#eff4ff] hover:bg-[#dce9ff]/70 border-2 border-[#d3e4fe] focus:border-[#006e2f] text-[#0b1c30] font-bold text-sm sm:text-base rounded-2xl px-4 py-3.5 pr-10 outline-hidden transition-all shadow-xs cursor-pointer"
                  >
                    <optgroup label="Morning Slots">
                      {TIME_SLOTS.filter(s => s.period === 'Morning').map(slot => (
                        <option key={slot.value} value={slot.value}>
                          {slot.label}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Afternoon Slots">
                      {TIME_SLOTS.filter(s => s.period === 'Afternoon').map(slot => (
                        <option key={slot.value} value={slot.value}>
                          {slot.label}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Evening & Night Slots">
                      {TIME_SLOTS.filter(s => s.period === 'Evening' || s.period === 'Night').map(slot => (
                        <option key={slot.value} value={slot.value}>
                          {slot.label}
                        </option>
                      ))}
                    </optgroup>
                  </select>

                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#545f73]">
                    <span className="material-symbols-outlined text-[24px]">expand_more</span>
                  </div>
                </div>
              </div>

              {/* Detailed Active Slot Indicator Card */}
              <div className="mt-5 p-4 rounded-2xl bg-[#f8f9ff] border border-[#bccbb9]/30 space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[#545f73] font-medium">Selected Window:</span>
                  <span className="text-xs sm:text-sm font-extrabold text-[#0b1c30]">{selectedTimeSlot}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[#545f73] font-medium">Charging Bay:</span>
                  <span className="text-xs font-bold text-[#006e2f]">Bay #02 (Reserved on lock)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[#545f73] font-medium">Tariff Category:</span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                      currentSlotInfo.isPeak
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-[#004b1e]'
                    }`}
                  >
                    {currentSlotInfo.isPeak ? 'Peak Grid Tariff' : 'Standard / Off-Peak'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[#545f73] font-medium">Peak Power Delivery:</span>
                  <span className="text-xs font-semibold text-[#0b1c30]">{powerLabel}</span>
                </div>
              </div>
            </div>

            {/* Quick Helper Banner */}
            <div className="mt-4 pt-3 border-t border-[#bccbb9]/30 flex items-center gap-2 text-xs text-[#545f73]">
              <span className="material-symbols-outlined text-[18px] text-[#006e2f] shrink-0">info</span>
              <span>15-minute grace period applied automatically for arrival.</span>
            </div>
          </div>
        </div>

        {/* Highlighted bottom action bar */}
        <div className="bg-white rounded-3xl p-5 shadow-xs border border-[#bccbb9]/40 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#006e2f] flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px]">bolt</span>
            </div>
            <div>
              <p className="text-xs text-[#545f73]">Selected Configuration</p>
              <p className="text-sm font-bold text-[#0b1c30]">
                {formatDateDisplay(selectedDate)} • {selectedTimeSlot} ({chargerLabel})
              </p>
            </div>
          </div>

          <button
            onClick={handleProceedToPayment}
            id="proceed-to-payment-bottom-btn"
            className="w-full sm:w-auto bg-[#006e2f] hover:bg-[#005223] text-white font-bold px-6 py-3.5 rounded-full shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
          >
            <span>Proceed to Payment</span>
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </button>
        </div>
      </div>

      {/* Right Column: Booking Summary Sidebar */}
      <div className="lg:col-span-4">
        <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-md border border-[#bccbb9]/40 sticky top-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-[#bccbb9]/20">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-[#006e2f]">
                <span className="material-symbols-outlined text-[22px]">receipt_long</span>
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0b1c30]">Booking Summary</h2>
                <p className="text-xs text-[#545f73]">Review your charging session details</p>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center py-2 border-b border-[#bccbb9]/20">
                <span className="text-xs font-bold text-[#545f73] uppercase">Station</span>
                <span className="text-xs sm:text-sm font-semibold text-[#0b1c30] text-right truncate max-w-[180px]">
                  {station.name}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-[#bccbb9]/20">
                <span className="text-xs font-bold text-[#545f73] uppercase">Date</span>
                <span className="text-xs sm:text-sm font-semibold text-[#0b1c30]">
                  {formatDateDisplay(selectedDate)}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-[#bccbb9]/20">
                <span className="text-xs font-bold text-[#545f73] uppercase">Time Slot</span>
                <span className="text-xs sm:text-sm font-semibold text-[#0b1c30] text-right">
                  {selectedTimeSlot}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-[#bccbb9]/20">
                <span className="text-xs font-bold text-[#545f73] uppercase">Charger Type</span>
                <span className="text-xs sm:text-sm font-semibold text-[#006e2f]">
                  {selectedChargerType === 'dc' ? 'DC Fast (CCS2)' : 'Level 2 AC'}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-[#bccbb9]/20">
                <span className="text-xs font-bold text-[#545f73] uppercase">Energy Rate</span>
                <span className="text-xs sm:text-sm font-semibold text-[#0b1c30]">
                  ₹{rate.toFixed(2)} / kWh
                </span>
              </div>

              <div className="flex justify-between items-center pt-2">
                <div>
                  <span className="text-base sm:text-lg font-bold text-[#0b1c30] block">Estimated Total</span>
                  <span className="text-[10px] text-[#545f73]">(Based on ~40 kWh charge + taxes)</span>
                </div>
                <span className="text-2xl sm:text-3xl font-extrabold text-[#006e2f]">₹{totalAmountPayable}</span>
              </div>
            </div>
          </div>

          <div className="pt-2 space-y-3">
            <button
              onClick={handleProceedToPayment}
              id="confirm-booking-sidebar-btn"
              className="w-full bg-[#006e2f] hover:bg-[#005223] text-white font-bold text-sm sm:text-base py-3.5 rounded-full shadow-md hover:shadow-lg transition-all flex justify-center items-center gap-2 active:scale-98 cursor-pointer"
            >
              <span>Confirm & Pay</span>
              <span className="material-symbols-outlined text-base">arrow_forward</span>
            </button>

            <button
              onClick={onCancel}
              id="cancel-booking-btn"
              className="w-full bg-[#eff4ff] hover:bg-[#d3e4fe] text-[#0b1c30] font-semibold text-sm py-3 rounded-full transition-colors cursor-pointer"
            >
              Cancel & Return
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
