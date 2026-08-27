import React, { useState } from 'react';
import { ChargingStation } from '../types';

interface AddStationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddStation: (station: ChargingStation) => void;
  onGoToAdmin: () => void;
}

export const AddStationModal: React.FC<AddStationModalProps> = ({
  isOpen,
  onClose,
  onAddStation,
  onGoToAdmin
}) => {
  const [stationName, setStationName] = useState('');
  const [address, setAddress] = useState('');
  const [ports, setPorts] = useState(4);
  const [powerKw, setPowerKw] = useState(150);
  const [rate, setRate] = useState(18.50);
  const [chargerType, setChargerType] = useState('DC Fast Charging');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stationName.trim()) return;

    const newStation: ChargingStation = {
      id: `station-${Date.now()}`,
      name: stationName,
      address: address || 'Ring Road, Near Lajpat Nagar, New Delhi',
      distance: '0.8 km away',
      status: 'available',
      openPorts: ports,
      totalPorts: ports,
      chargerType,
      powerKw,
      ratePerKwh: rate,
      rating: 5.0,
      reviewCount: 1,
      imageUrl: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80',
      coordinates: { x: 50, y: 50, lat: 28.6139, lng: 77.2090 },
      connectors: ['CCS2', 'Type 2', 'Bharat DC001']
    };

    onAddStation(newStation);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#bccbb9]/30 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-[#006e2f]">
              <span className="material-symbols-outlined">add_business</span>
            </div>
            <div>
              <h3 className="font-bold text-lg text-[#0b1c30]">Register Charging Station</h3>
              <p className="text-xs text-[#545f73]">List your charger on the EVConnect India network</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#eff4ff] flex items-center justify-center text-[#545f73] hover:text-[#0b1c30] cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#545f73] uppercase mb-1">
              Station Name
            </label>
            <input
              type="text"
              required
              value={stationName}
              onChange={(e) => setStationName(e.target.value)}
              placeholder="e.g. Aerocity FastCharge Hub"
              className="w-full px-3 py-2 bg-[#eff4ff] rounded-xl text-sm border border-[#bccbb9]/40 focus:border-[#006e2f] focus:ring-2 focus:ring-[#006e2f]/20 outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#545f73] uppercase mb-1">
              Address / Location
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. Asset 8, Hospitality District, Aerocity, New Delhi"
              className="w-full px-3 py-2 bg-[#eff4ff] rounded-xl text-sm border border-[#bccbb9]/40 focus:border-[#006e2f] focus:ring-2 focus:ring-[#006e2f]/20 outline-hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#545f73] uppercase mb-1">
                Number of Ports
              </label>
              <input
                type="number"
                min="1"
                max="24"
                value={ports}
                onChange={(e) => setPorts(Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#eff4ff] rounded-xl text-sm border border-[#bccbb9]/40 focus:border-[#006e2f] focus:ring-2 focus:ring-[#006e2f]/20 outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#545f73] uppercase mb-1">
                Power (kW)
              </label>
              <select
                value={powerKw}
                onChange={(e) => setPowerKw(Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#eff4ff] rounded-xl text-sm border border-[#bccbb9]/40 focus:border-[#006e2f] focus:ring-2 focus:ring-[#006e2f]/20 outline-hidden"
              >
                <option value={22}>22 kW (Level 2 AC)</option>
                <option value={50}>50 kW (DC Fast)</option>
                <option value={60}>60 kW (Dual Gun DC)</option>
                <option value={120}>120 kW (DC Ultra Fast)</option>
                <option value={240}>240 kW (Hypercharger)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#545f73] uppercase mb-1">
                Price per kWh (₹)
              </label>
              <input
                type="number"
                step="0.50"
                min="5"
                max="40"
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#eff4ff] rounded-xl text-sm border border-[#bccbb9]/40 focus:border-[#006e2f] focus:ring-2 focus:ring-[#006e2f]/20 outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#545f73] uppercase mb-1">
                Connector Type
              </label>
              <select
                value={chargerType}
                onChange={(e) => setChargerType(e.target.value)}
                className="w-full px-3 py-2 bg-[#eff4ff] rounded-xl text-sm border border-[#bccbb9]/40 focus:border-[#006e2f] focus:ring-2 focus:ring-[#006e2f]/20 outline-hidden"
              >
                <option value="DC Fast Charging">DC Fast (CCS2 / Bharat DC)</option>
                <option value="Level 2 Charging">Level 2 (Type 2 AC)</option>
                <option value="Multi-Standard Hub">Multi-Standard Hub</option>
              </select>
            </div>
          </div>

          <div className="pt-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToAdmin();
              }}
              className="px-4 py-2.5 bg-[#eff4ff] text-[#006e2f] hover:bg-[#d3e4fe] font-semibold text-xs rounded-full transition-colors cursor-pointer"
            >
              Open Owner Portal
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs text-[#545f73] font-semibold rounded-full hover:bg-gray-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#006e2f] text-white text-xs font-semibold rounded-full hover:bg-[#005223] transition-colors shadow-xs cursor-pointer"
              >
                Publish Station
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
