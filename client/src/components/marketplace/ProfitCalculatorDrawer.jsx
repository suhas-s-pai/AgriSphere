import React from 'react';
import { X, Sliders, Truck, DollarSign, Package, Scale, RotateCcw, Check, Info } from 'lucide-react';

const VEHICLE_PRESETS = [
  {
    name: 'Small Auto / Tata Ace (Up to 1 Ton)',
    baseFare: 120,
    ratePerKm: 12,
    loadingPerQuintal: 15,
    description: 'Most popular for local village-to-mandi hauls (crates & bags)',
  },
  {
    name: 'Pickup Truck (Bolero 1.5 - 2 Ton)',
    baseFare: 250,
    ratePerKm: 16,
    loadingPerQuintal: 12,
    description: 'Medium distance mandi transport with bulk vegetable crates',
  },
  {
    name: 'Tractor Trolley / Heavy Haul (3 - 6 Ton)',
    baseFare: 450,
    ratePerKm: 22,
    loadingPerQuintal: 10,
    description: 'Ideal for sugarcane, grains, maize, and large harvest lots',
  },
  {
    name: 'Self Transport / 2-Wheeler (Small Lots)',
    baseFare: 40,
    ratePerKm: 5,
    loadingPerQuintal: 5,
    description: 'For small sample lots, spices, arecanut, or local market hops',
  },
];

const ProfitCalculatorDrawer = ({
  isOpen,
  onClose,
  transportSettings,
  onChangeSettings,
  onResetDefaults,
}) => {
  if (!isOpen) return null;

  const handlePresetSelect = (preset) => {
    onChangeSettings({
      ...transportSettings,
      baseFare: preset.baseFare,
      ratePerKm: preset.ratePerKm,
      loadingPerQuintal: preset.loadingPerQuintal,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl border border-emerald-100 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-emerald-50 to-green-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-xs">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-gray-900 text-base">Expense & Profit Rate Customizer</h3>
              <p className="text-xs text-gray-500">Fine-tune transport & handling charges for your farm location</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white text-gray-400 hover:text-gray-600 hover:bg-gray-100 flex items-center justify-center transition border border-gray-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-5 text-xs text-gray-700">
          {/* Info Banner */}
          <div className="bg-emerald-50 border border-emerald-200/70 rounded-2xl p-3 flex gap-2.5 items-start text-emerald-950">
            <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed">
              AgriSphere uses these realistic rates to calculate your <strong>True Net Profit</strong> for each buyer.
              Adjust them according to your local transport availability and hired vehicle charges.
            </p>
          </div>

          {/* Quick Vehicle Presets */}
          <div className="space-y-2">
            <label className="font-bold text-gray-900 text-xs block">Choose Vehicle Transport Type</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {VEHICLE_PRESETS.map((preset) => {
                const isSelected =
                  transportSettings.baseFare === preset.baseFare &&
                  transportSettings.ratePerKm === preset.ratePerKm;
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handlePresetSelect(preset)}
                    className={`p-3 rounded-2xl text-left border transition text-xs space-y-1 ${
                      isSelected
                        ? 'border-emerald-700 bg-emerald-50/80 ring-1 ring-emerald-700'
                        : 'border-gray-200 bg-white hover:border-emerald-300 hover:bg-gray-50/60'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold text-gray-900 text-[11px]">
                      <span className="truncate">{preset.name}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />}
                    </div>
                    <div className="text-[11px] text-emerald-700 font-semibold">
                      Base ₹{preset.baseFare} + ₹{preset.ratePerKm}/km
                    </div>
                    <div className="text-[10px] text-gray-500 leading-tight line-clamp-1">
                      {preset.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Values Form */}
          <div className="space-y-3.5 pt-2 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <span className="font-bold text-gray-900 text-xs">Custom Detailed Rates</span>
              <button
                type="button"
                onClick={onResetDefaults}
                className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset Defaults
              </button>
            </div>

            {/* Base Fare */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div>
                <label className="font-semibold text-gray-800 block text-[11px]">Vehicle Base Fare (₹)</label>
                <span className="text-[10px] text-gray-500">Minimum dispatch / vehicle hire fee</span>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
                <input
                  type="number"
                  min="0"
                  step="10"
                  value={transportSettings.baseFare}
                  onChange={(e) =>
                    onChangeSettings({ ...transportSettings, baseFare: Number(e.target.value) || 0 })
                  }
                  className="w-full pl-7 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-900 focus:bg-white focus:border-emerald-600 outline-none"
                />
              </div>
            </div>

            {/* Per Km Rate */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div>
                <label className="font-semibold text-gray-800 block text-[11px]">Distance Rate (₹ / km)</label>
                <span className="text-[10px] text-gray-500">Fuel & driver charge per kilometer</span>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={transportSettings.ratePerKm}
                  onChange={(e) =>
                    onChangeSettings({ ...transportSettings, ratePerKm: Number(e.target.value) || 0 })
                  }
                  className="w-full pl-7 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-900 focus:bg-white focus:border-emerald-600 outline-none"
                />
              </div>
            </div>

            {/* Loading & Unloading */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div>
                <label className="font-semibold text-gray-800 block text-[11px]">Loading & Unloading (₹ / quintal)</label>
                <span className="text-[10px] text-gray-500">Hamali / labor charge per 100 kg</span>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={transportSettings.loadingPerQuintal}
                  onChange={(e) =>
                    onChangeSettings({ ...transportSettings, loadingPerQuintal: Number(e.target.value) || 0 })
                  }
                  className="w-full pl-7 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-900 focus:bg-white focus:border-emerald-600 outline-none"
                />
              </div>
            </div>

            {/* Packaging cost per kg */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div>
                <label className="font-semibold text-gray-800 block text-[11px]">Packaging & Crates (₹ / kg)</label>
                <span className="text-[10px] text-gray-500">Plastic crates, gunny bags, twine</span>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={transportSettings.packagingPerKg}
                  onChange={(e) =>
                    onChangeSettings({ ...transportSettings, packagingPerKg: Number(e.target.value) || 0 })
                  }
                  className="w-full pl-7 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-900 focus:bg-white focus:border-emerald-600 outline-none"
                />
              </div>
            </div>

            {/* Mandi weighment / other fee */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div>
                <label className="font-semibold text-gray-800 block text-[11px]">Mandi Weighment & Tolls (₹)</label>
                <span className="text-[10px] text-gray-500">Electronic scale fee, entry slip</span>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
                <input
                  type="number"
                  min="0"
                  step="5"
                  value={transportSettings.otherCharges}
                  onChange={(e) =>
                    onChangeSettings({ ...transportSettings, otherCharges: Number(e.target.value) || 0 })
                  }
                  className="w-full pl-7 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-900 focus:bg-white focus:border-emerald-600 outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 flex items-center justify-end gap-2 bg-gray-50">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs shadow-xs transition"
          >
            Apply & Recalculate Profit
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfitCalculatorDrawer;
