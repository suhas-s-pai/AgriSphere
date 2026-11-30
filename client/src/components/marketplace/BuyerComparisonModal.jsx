import React from 'react';
import {
  X,
  Scale,
  Award,
  TrendingUp,
  MapPin,
  Phone,
  Send,
  CheckCircle2,
  AlertCircle,
  Truck,
  Sparkles,
} from 'lucide-react';

const BuyerComparisonModal = ({
  isOpen,
  onClose,
  buyers = [],
  cropName = 'Produce',
  quantity = 100,
  unit = 'kg',
  onSelectEnquiry,
}) => {
  if (!isOpen || buyers.length === 0) return null;

  // Find max net profit for comparison baseline
  const maxNetProfit = Math.max(...buyers.map((b) => b.financials?.netProfit ?? 0));
  const minDistance = Math.min(...buyers.map((b) => b.distanceKm ?? 9999));
  const maxPrice = Math.max(...buyers.map((b) => b.offered_price_per_kg ?? 0));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-emerald-100 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-emerald-50 via-green-50/40 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-xs">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-gray-900 text-base sm:text-lg">
                  Side-by-Side Buyer Profit Comparison
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                  {buyers.length} Buyers Selected
                </span>
              </div>
              <p className="text-xs text-gray-500">
                Comparing net profits for{' '}
                <strong className="text-emerald-800">{quantity} {unit}</strong> of{' '}
                <strong className="text-emerald-800">{cropName}</strong>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white text-gray-400 hover:text-gray-600 hover:bg-gray-100 flex items-center justify-center transition border border-gray-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Comparison Table / Grid */}
        <div className="p-5 overflow-x-auto overflow-y-auto">
          <div className="min-w-[650px] grid grid-cols-1 divide-y divide-gray-100">
            {/* Top Cards for each buyer */}
            <div className="grid grid-cols-12 gap-3 pb-4">
              <div className="col-span-3 text-xs font-bold text-gray-400 uppercase tracking-wider flex items-end">
                Buyer & Terms
              </div>
              {buyers.map((buyer) => {
                const isBest = buyer.financials?.netProfit === maxNetProfit;
                return (
                  <div
                    key={buyer.id}
                    className={`col-span-${Math.floor(9 / buyers.length)} p-3 rounded-2xl border transition relative space-y-2 ${
                      isBest
                        ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600 shadow-xs'
                        : 'border-gray-200 bg-gray-50/40'
                    }`}
                  >
                    {isBest && (
                      <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-emerald-700 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs whitespace-nowrap">
                        <Award className="w-3 h-3 text-amber-300" /> HIGHEST NET PROFIT
                      </div>
                    )}
                    <h4 className="font-black text-gray-900 text-xs line-clamp-1 pt-1" title={buyer.name}>
                      {buyer.name}
                    </h4>
                    <p className="text-[11px] text-gray-500 line-clamp-1">
                      {buyer.district}, {buyer.state}
                    </p>
                    <div className="flex items-center gap-1 text-[10px] text-emerald-800 bg-white/80 rounded px-1.5 py-0.5 border border-emerald-100 font-semibold w-fit">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>{buyer.category_label || buyer.buyer_type}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Row 1: Buying Price */}
            <div className="grid grid-cols-12 gap-3 py-3 items-center">
              <div className="col-span-3 text-xs font-bold text-gray-700">
                Offered Price per {unit}
              </div>
              {buyers.map((buyer) => (
                <div key={buyer.id} className={`col-span-${Math.floor(9 / buyers.length)} text-xs`}>
                  <div className="text-sm font-black text-gray-900">
                    ₹{buyer.offered_price_per_kg}
                    <span className="text-[10px] font-normal text-gray-500"> / kg</span>
                  </div>
                  <div className="text-[10px] text-gray-500 font-medium">
                    (₹{buyer.offered_price_per_quintal} / qtl)
                  </div>
                  {buyer.offered_price_per_kg === maxPrice && (
                    <span className="inline-block mt-0.5 text-[9px] font-bold text-blue-700 bg-blue-50 px-1 rounded">
                      Highest Gross Price
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Row 2: Distance */}
            <div className="grid grid-cols-12 gap-3 py-3 items-center bg-gray-50/50 rounded-xl px-2">
              <div className="col-span-3 text-xs font-bold text-gray-700 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" /> Distance from Farm
              </div>
              {buyers.map((buyer) => (
                <div key={buyer.id} className={`col-span-${Math.floor(9 / buyers.length)} text-xs`}>
                  <span className="font-bold text-gray-900">{buyer.distanceKm ?? '--'} km</span>
                  {buyer.distanceKm === minDistance && (
                    <span className="block text-[9px] font-bold text-emerald-700">
                      Nearest Option
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Row 3: Estimated Transport Cost */}
            <div className="grid grid-cols-12 gap-3 py-3 items-center">
              <div className="col-span-3 text-xs font-bold text-gray-700 flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-gray-500" /> Estimated Transport Cost
              </div>
              {buyers.map((buyer) => (
                <div key={buyer.id} className={`col-span-${Math.floor(9 / buyers.length)} text-xs`}>
                  <span className="font-bold text-red-700">
                    -₹{buyer.financials?.expensesBreakdown?.transportCost?.toLocaleString('en-IN')}
                  </span>
                  <span className="block text-[10px] text-gray-400">
                    (₹{buyer.financials?.expensesBreakdown?.baseFare} base + {buyer.distanceKm} km)
                  </span>
                </div>
              ))}
            </div>

            {/* Row 4: Loading & Handling Expenses */}
            <div className="grid grid-cols-12 gap-3 py-3 items-center bg-gray-50/50 rounded-xl px-2">
              <div className="col-span-3 text-xs font-bold text-gray-700">
                Loading & Packaging Fees
              </div>
              {buyers.map((buyer) => {
                const loading = buyer.financials?.expensesBreakdown?.loadingCost || 0;
                const pack = buyer.financials?.expensesBreakdown?.packagingCost || 0;
                const misc = buyer.financials?.expensesBreakdown?.otherCharges || 0;
                return (
                  <div key={buyer.id} className={`col-span-${Math.floor(9 / buyers.length)} text-xs`}>
                    <span className="font-semibold text-gray-700">
                      -₹{(loading + pack + misc).toLocaleString('en-IN')}
                    </span>
                    <span className="block text-[10px] text-gray-400">
                      Load: ₹{loading} • Pack: ₹{pack}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Row 5: Gross Revenue */}
            <div className="grid grid-cols-12 gap-3 py-3 items-center">
              <div className="col-span-3 text-xs font-bold text-gray-700">
                Gross Expected Revenue
              </div>
              {buyers.map((buyer) => (
                <div key={buyer.id} className={`col-span-${Math.floor(9 / buyers.length)} text-xs`}>
                  <span className="font-black text-gray-900 text-sm">
                    ₹{buyer.financials?.grossRevenue?.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            {/* Row 6: Total Estimated Expenses */}
            <div className="grid grid-cols-12 gap-3 py-3 items-center bg-red-50/40 rounded-xl px-2">
              <div className="col-span-3 text-xs font-bold text-red-900">
                Total Estimated Expenses
              </div>
              {buyers.map((buyer) => (
                <div key={buyer.id} className={`col-span-${Math.floor(9 / buyers.length)} text-xs`}>
                  <span className="font-bold text-red-700">
                    ₹{buyer.financials?.totalEstimatedExpenses?.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            {/* Row 7: NET PROFIT (KEY ROW) */}
            <div className="grid grid-cols-12 gap-3 py-4 items-center bg-emerald-50 rounded-2xl px-3 border border-emerald-200">
              <div className="col-span-3 text-xs font-black text-emerald-950 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-700" /> FINAL ESTIMATED NET PROFIT
              </div>
              {buyers.map((buyer) => {
                const isBest = buyer.financials?.netProfit === maxNetProfit;
                const profitDiff = isBest ? 0 : maxNetProfit - (buyer.financials?.netProfit ?? 0);
                return (
                  <div key={buyer.id} className={`col-span-${Math.floor(9 / buyers.length)}`}>
                    <div className="text-base sm:text-lg font-black text-emerald-900">
                      ₹{buyer.financials?.netProfit?.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] font-semibold text-emerald-700">
                      Net: ₹{buyer.financials?.effectiveNetPricePerKg}/kg
                    </div>
                    {!isBest && profitDiff > 0 && (
                      <div className="text-[10px] font-bold text-amber-700 mt-1">
                        -₹{profitDiff.toLocaleString('en-IN')} vs Top Pick
                      </div>
                    )}
                    {isBest && (
                      <div className="text-[10px] font-bold text-emerald-800 bg-emerald-200/70 px-1.5 py-0.5 rounded mt-1 w-fit">
                        Recommended Best
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Row 8: Quantity Requirements */}
            <div className="grid grid-cols-12 gap-3 py-3 items-center">
              <div className="col-span-3 text-xs font-bold text-gray-700">
                Accepted Lot Quantity
              </div>
              {buyers.map((buyer) => (
                <div key={buyer.id} className={`col-span-${Math.floor(9 / buyers.length)} text-xs text-gray-600`}>
                  <span>Min: <strong>{buyer.min_quantity} kg</strong></span>
                  {buyer.max_quantity && (
                    <span className="block text-[10px] text-gray-500">Max: {buyer.max_quantity} kg</span>
                  )}
                </div>
              ))}
            </div>

            {/* Row 9: Quality & Payment Terms */}
            <div className="grid grid-cols-12 gap-3 py-3 items-center bg-gray-50/50 rounded-xl px-2">
              <div className="col-span-3 text-xs font-bold text-gray-700">
                Quality & Payment Terms
              </div>
              {buyers.map((buyer) => (
                <div key={buyer.id} className={`col-span-${Math.floor(9 / buyers.length)} text-[11px] text-gray-600 space-y-1`}>
                  <div>Grade: <strong className="text-gray-900">{buyer.quality_grade_required}</strong></div>
                  <div className="text-[10px] text-gray-500 line-clamp-1">{buyer.payment_terms}</div>
                </div>
              ))}
            </div>

            {/* Row 10: Action Buttons */}
            <div className="grid grid-cols-12 gap-3 pt-4 items-center">
              <div className="col-span-3 text-xs font-bold text-gray-400">
                Action
              </div>
              {buyers.map((buyer) => (
                <div key={buyer.id} className={`col-span-${Math.floor(9 / buyers.length)} flex flex-col gap-1.5`}>
                  {buyer.contact && (
                    <a
                      href={`tel:${buyer.contact}`}
                      className="w-full flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border border-gray-300 hover:border-emerald-600 text-gray-800 text-xs font-bold hover:bg-gray-50 transition"
                    >
                      <Phone className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Call Buyer</span>
                    </a>
                  )}
                  <button
                    onClick={() => {
                      onClose();
                      onSelectEnquiry(buyer);
                    }}
                    className="w-full flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition shadow-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Enquiry</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 bg-gray-50">
          <span>* All calculations account for distance-based fuel, vehicle dispatch, loading hamali, and weighment.</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold hover:bg-gray-100 transition"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};

export default BuyerComparisonModal;
