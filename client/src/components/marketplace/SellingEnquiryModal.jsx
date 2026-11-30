import React, { useState, useEffect } from 'react';
import {
  X,
  Send,
  Phone,
  Calendar,
  Truck,
  CheckCircle2,
  DollarSign,
  AlertCircle,
  FileText,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { buyerApi } from '../../services/api.js';

const SellingEnquiryModal = ({
  isOpen,
  onClose,
  buyer,
  cropName = 'Tomato',
  quantity = 100,
  unit = 'kg',
  qualityGrade = 'Grade A',
  user,
  onSuccess,
}) => {
  if (!isOpen || !buyer) return null;

  const [formData, setFormData] = useState({
    expectedPrice: buyer.offered_price_per_kg || '',
    farmerPhone: user?.mobile_number || user?.phone || '',
    farmerName: user?.full_name || '',
    preferredDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // tomorrow
    deliveryMode: 'farmer_delivery', // 'farmer_delivery' | 'buyer_pickup'
    farmerNotes: '',
    agreedToTerms: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (buyer) {
      setFormData((prev) => ({
        ...prev,
        expectedPrice: buyer.offered_price_per_kg || '',
        farmerPhone: user?.mobile_number || user?.phone || prev.farmerPhone,
        farmerName: user?.full_name || prev.farmerName,
      }));
      setError('');
      setSuccess(false);
    }
  }, [buyer, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.farmerPhone || formData.farmerPhone.trim().length < 8) {
      setError('Please provide a valid contact phone number so the buyer can reach you.');
      return;
    }
    if (!formData.agreedToTerms) {
      setError('Please confirm that you wish to submit this harvest selling enquiry.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const payload = {
        buyer_id: buyer.buyer_id || buyer.id,
        buyer_name: buyer.name,
        offer_id: buyer.offer_id,
        crop_name: cropName,
        category: buyer.category || 'Vegetables',
        quantity: Number(quantity),
        unit: unit,
        quality_grade: qualityGrade,
        offered_price_per_unit: Number(buyer.offered_price_per_kg),
        expected_price_per_unit: Number(formData.expectedPrice) || Number(buyer.offered_price_per_kg),
        estimated_distance_km: Number(buyer.distanceKm || 0),
        estimated_transport_cost: Number(buyer.financials?.expensesBreakdown?.transportCost || 0),
        estimated_other_expenses: Number(
          (buyer.financials?.expensesBreakdown?.loadingCost || 0) +
          (buyer.financials?.expensesBreakdown?.packagingCost || 0) +
          (buyer.financials?.expensesBreakdown?.otherCharges || 0)
        ),
        estimated_gross_revenue: Number(buyer.financials?.grossRevenue || 0),
        estimated_net_profit: Number(buyer.financials?.netProfit || 0),
        preferred_sale_date: formData.preferredDate,
        delivery_mode: formData.deliveryMode,
        farmer_name: formData.farmerName || 'AgriSphere Farmer',
        farmer_phone: formData.farmerPhone,
        farmer_notes: formData.farmerNotes,
      };

      const res = await buyerApi.submitEnquiry(payload);
      if (res.data?.status === 'success') {
        setSuccess(true);
        if (onSuccess) onSuccess(res.data.data);
      } else {
        setError(res.data?.message || 'Failed to submit selling enquiry.');
      }
    } catch (err) {
      console.error('[SUBMIT ENQUIRY ERROR]', err);
      setError(err.response?.data?.message || 'Network error while submitting enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] flex flex-col shadow-2xl border border-emerald-100 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-emerald-50 to-green-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-xs">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-gray-900 text-base">Submit Crop Selling Enquiry</h3>
              <p className="text-xs text-gray-500">Direct enquiry with transparent profit calculation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white text-gray-400 hover:text-gray-600 hover:bg-gray-100 flex items-center justify-center transition border border-gray-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        {success ? (
          <div className="p-8 text-center space-y-4 my-auto">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-black text-gray-900">Enquiry Submitted Successfully!</h4>
            <p className="text-xs text-gray-600 max-w-sm mx-auto leading-relaxed">
              Your selling enquiry for <strong>{quantity} {unit}</strong> of <strong>{cropName}</strong> has been forwarded to{' '}
              <strong>{buyer.name}</strong>. The buyer will review your lot and call you shortly.
            </p>
            <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-950 font-semibold space-y-1">
              <div>Expected Net Profit: ₹{buyer.financials?.netProfit?.toLocaleString('en-IN')}</div>
              <div className="text-[11px] text-gray-500 font-normal">
                Estimated Delivery: {new Date(formData.preferredDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
              </div>
            </div>
            {buyer.contact && (
              <div className="pt-2">
                <a
                  href={`tel:${buyer.contact}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 text-white font-bold text-xs hover:bg-emerald-800 transition shadow-xs"
                >
                  <Phone className="w-4 h-4" /> Call Buyer Now ({buyer.contact})
                </a>
              </div>
            )}
            <div className="pt-2">
              <button
                onClick={onClose}
                className="px-6 py-2 bg-gray-100 text-gray-700 rounded-xl font-bold text-xs hover:bg-gray-200 transition"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs text-gray-700">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Deal Snapshot Card */}
            <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-3.5 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">
                    Target Buyer & Location
                  </span>
                  <h4 className="font-bold text-gray-900 text-sm">{buyer.name}</h4>
                  <p className="text-[11px] text-gray-500">
                    {buyer.address || `${buyer.district}, ${buyer.state}`} •{' '}
                    <strong className="text-emerald-800">{buyer.distanceKm ?? '--'} km away</strong>
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-gray-500 uppercase block">Offered Price</span>
                  <span className="text-base font-black text-emerald-900">₹{buyer.offered_price_per_kg}</span>
                  <span className="text-[10px] text-gray-500"> / kg</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-emerald-200/50 text-[11px]">
                <div className="bg-white/80 p-2 rounded-xl text-center border border-emerald-100">
                  <span className="text-gray-400 block text-[9px] uppercase font-bold">Crop & Grade</span>
                  <strong className="text-gray-800">{cropName} ({qualityGrade})</strong>
                </div>
                <div className="bg-white/80 p-2 rounded-xl text-center border border-emerald-100">
                  <span className="text-gray-400 block text-[9px] uppercase font-bold">Total Lot</span>
                  <strong className="text-gray-800">{quantity} {unit}</strong>
                </div>
                <div className="bg-white/80 p-2 rounded-xl text-center border border-emerald-100">
                  <span className="text-emerald-700 block text-[9px] uppercase font-black">Est. Net Profit</span>
                  <strong className="text-emerald-900">₹{buyer.financials?.netProfit?.toLocaleString('en-IN')}</strong>
                </div>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-3">
              {/* Expected Price & Contact Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-900 text-[11px] block mb-1">
                    Your Expected Selling Price (₹ / kg)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
                    <input
                      type="number"
                      step="0.5"
                      min="1"
                      value={formData.expectedPrice}
                      onChange={(e) => setFormData({ ...formData, expectedPrice: e.target.value })}
                      placeholder={buyer.offered_price_per_kg}
                      className="w-full pl-7 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-900 focus:bg-white focus:border-emerald-600 outline-none"
                    />
                  </div>
                  <span className="text-[10px] text-gray-400">Buyer offered ₹{buyer.offered_price_per_kg}/kg</span>
                </div>

                <div>
                  <label className="font-bold text-gray-900 text-[11px] block mb-1">
                    Your Contact Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={formData.farmerPhone}
                      onChange={(e) => setFormData({ ...formData, farmerPhone: e.target.value })}
                      placeholder="e.g. +91 98455 XXXXX"
                      className="w-full pl-8 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-900 focus:bg-white focus:border-emerald-600 outline-none"
                    />
                  </div>
                  <span className="text-[10px] text-gray-400">Buyer will call to confirm inspection</span>
                </div>
              </div>

              {/* Preferred Date & Delivery Mode */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-900 text-[11px] block mb-1">
                    Preferred Delivery / Sale Date
                  </label>
                  <div className="relative">
                    <Calendar className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      value={formData.preferredDate}
                      onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                      className="w-full pl-8 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-900 focus:bg-white focus:border-emerald-600 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-gray-900 text-[11px] block mb-1">
                    Transport & Delivery Mode
                  </label>
                  <div className="relative">
                    <Truck className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <select
                      value={formData.deliveryMode}
                      onChange={(e) => setFormData({ ...formData, deliveryMode: e.target.value })}
                      className="w-full pl-8 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 focus:bg-white focus:border-emerald-600 outline-none"
                    >
                      <option value="farmer_delivery">Farmer Delivers to Shop/Mandi</option>
                      <option value="buyer_pickup">Request Buyer Farm-Gate Pickup</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Farmer Notes */}
              <div>
                <label className="font-bold text-gray-900 text-[11px] block mb-1">
                  Produce Quality Notes / Special Requests (Optional)
                </label>
                <textarea
                  rows={2}
                  value={formData.farmerNotes}
                  onChange={(e) => setFormData({ ...formData, farmerNotes: e.target.value })}
                  placeholder="e.g. 50 crates harvested this morning, uniform grade, ready for early weighment."
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:bg-white focus:border-emerald-600 outline-none resize-none"
                />
              </div>

              {/* Confirmation terms checkbox */}
              <div className="pt-2">
                <label className="flex items-start gap-2.5 cursor-pointer bg-gray-50 p-3 rounded-2xl border border-gray-200">
                  <input
                    type="checkbox"
                    checked={formData.agreedToTerms}
                    onChange={(e) => setFormData({ ...formData, agreedToTerms: e.target.checked })}
                    className="mt-0.5 rounded text-emerald-700 focus:ring-emerald-600"
                  />
                  <span className="text-[11px] text-gray-600 leading-tight">
                    I confirm this selling enquiry with the proposed quantity and price.
                    <strong> No automated sale is completed</strong> until both parties inspect and agree on spot weighment.
                  </span>
                </label>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs font-semibold text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs shadow-xs transition flex items-center gap-2 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting Enquiry...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit Enquiry</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default SellingEnquiryModal;
