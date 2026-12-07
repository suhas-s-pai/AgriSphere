import React from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ArrowDownRight, AlertCircle } from 'lucide-react';
import { useLocationContext } from '../../context/LocationContext.jsx';
import { getCommodityPrices } from '../../services/marketService.js';

const MarketPricesPanel = () => {
  const { activeField, city, district, state, latitude, longitude } = useLocationContext();
  const prices = getCommodityPrices({ state, district, city, latitude, longitude }).slice(0, 5);
  const regionLabel = activeField?.field_name
    ? `${activeField.field_name} (${city || district || state || 'Active Field'})`
    : district || city || state || 'Active Field';

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-[#14532D]">Market Prices</h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Relevant APMC market rates for {regionLabel}
          </p>
        </div>
        <NavLink
          to="/market-prices"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:underline"
        >
          View All Prices
          <ArrowRight className="w-3.5 h-3.5" />
        </NavLink>
      </div>

      {prices.length === 0 ? (
        <div className="mt-4 p-6 rounded-xl bg-[#F8FAF6] border border-slate-200 flex items-center gap-3 text-xs text-slate-600">
          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
          <span>No verified market price reports are currently available for your selected field location.</span>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-[#64748B] uppercase">
                <th className="py-3 px-4">Crop Name</th>
                <th className="py-3 px-4">Market Name</th>
                <th className="py-3 px-4">Market Price</th>
                <th className="py-3 px-4 text-right">Price Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {prices.map((item) => {
                const isUp = item.trend !== 'down';
                return (
                  <tr key={item.id} className="hover:bg-[#F8FAF6] transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-[#1F2937]">{item.crop}</td>
                    <td className="py-3.5 px-4 text-[#64748B] text-xs">{item.marketName}</td>
                    <td className="py-3.5 px-4 font-bold text-[#1F2937]">{item.perKg}</td>
                    <td className="py-3.5 px-4 text-right">
                      <span
                        className={`inline-flex items-center text-xs font-semibold ${
                          isUp ? 'text-[#15803D]' : 'text-rose-600'
                        }`}
                      >
                        {isUp ? (
                          <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                        ) : (
                          <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
                        )}
                        {item.change}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MarketPricesPanel;
