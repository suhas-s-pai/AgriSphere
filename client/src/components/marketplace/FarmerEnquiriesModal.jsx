import React, { useState, useEffect } from 'react';
import {
  X,
  FileText,
  Clock,
  CheckCircle2,
  Phone,
  AlertCircle,
  Truck,
  Building2,
  Calendar,
  Sparkles,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { buyerApi } from '../../services/api.js';

const STATUS_CONFIG = {
  pending: {
    label: 'Pending Review',
    color: 'bg-amber-100 text-amber-900 border-amber-200',
    icon: Clock,
  },
  contacted: {
    label: 'Under Negotiation',
    color: 'bg-blue-100 text-blue-900 border-blue-200',
    icon: Phone,
  },
  accepted: {
    label: 'Offer Accepted / Slot Booked',
    color: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    icon: CheckCircle2,
  },
  completed: {
    label: 'Sale Completed',
    color: 'bg-purple-100 text-purple-900 border-purple-200',
    icon: CheckCircle2,
  },
  declined: {
    label: 'Declined',
    color: 'bg-gray-100 text-gray-700 border-gray-200',
    icon: AlertCircle,
  },
};

const FarmerEnquiriesModal = ({ isOpen, onClose, farmerId, user }) => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  const fetchEnquiries = async () => {
    setLoading(true);
    try {
      const res = await buyerApi.getEnquiries({ farmerId: farmerId || user?.id });
      if (res.data?.status === 'success') {
        setEnquiries(res.data.data || []);
      }
    } catch (err) {
      console.warn('Failed to load enquiries:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchEnquiries();
    }
  }, [isOpen, farmerId]);

  if (!isOpen) return null;

  const filtered = enquiries.filter((e) =>
    filterStatus === 'all' ? true : e.status === filterStatus
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-emerald-100 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-emerald-50 to-green-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-xs">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-gray-900 text-base sm:text-lg">
                My Crop Selling Enquiries
              </h3>
              <p className="text-xs text-gray-500">Track quotes, buyer responses, and accepted delivery slots</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchEnquiries}
              className="p-2 rounded-xl text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 transition border border-gray-200"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white text-gray-400 hover:text-gray-600 hover:bg-gray-100 flex items-center justify-center transition border border-gray-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-1.5 overflow-x-auto text-xs bg-gray-50/50">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              filterStatus === 'all'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            All Enquiries ({enquiries.length})
          </button>
          <button
            onClick={() => setFilterStatus('pending')}
            className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              filterStatus === 'pending'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilterStatus('accepted')}
            className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              filterStatus === 'accepted'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            Accepted / Booked
          </button>
        </div>

        {/* List of Enquiries */}
        <div className="p-5 overflow-y-auto space-y-3 flex-1 text-xs text-gray-700">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-emerald-800 space-y-2">
              <Loader2 className="w-8 h-8 animate-spin" />
              <span className="text-xs font-semibold text-gray-500">Loading your selling enquiries...</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <FileText className="w-12 h-12 text-gray-300 mx-auto" />
              <h4 className="font-bold text-gray-800 text-sm">No selling enquiries found</h4>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                Explore nearby crop buyers in the Marketplace and click "Send Selling Enquiry" to request price quotes and delivery slots.
              </p>
            </div>
          ) : (
            filtered.map((enq) => {
              const statusCfg = STATUS_CONFIG[enq.status] || STATUS_CONFIG.pending;
              const StatusIcon = statusCfg.icon;

              return (
                <div
                  key={enq.id}
                  className="bg-white rounded-2xl border border-gray-200 p-4 hover:border-emerald-500 transition space-y-3 shadow-xs"
                >
                  {/* Top Bar: Status + Date */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusCfg.color}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        <span>{statusCfg.label}</span>
                      </span>
                      <span className="text-[10px] text-gray-400">
                        ID: {enq.id} • {new Date(enq.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-gray-500 font-medium">Estimated Net Profit:</span>
                      <strong className="text-emerald-800 text-sm">
                        ₹{enq.estimated_net_profit?.toLocaleString('en-IN')}
                      </strong>
                    </div>
                  </div>

                  {/* Main Details Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-gray-50/70 rounded-xl border border-gray-100 text-[11px]">
                    <div>
                      <span className="text-gray-400 block text-[9px] uppercase font-bold">Crop & Quantity</span>
                      <strong className="text-gray-900 text-xs">{enq.quantity} {enq.unit} {enq.crop_name}</strong>
                      <div className="text-gray-500">Quality: {enq.quality_grade || 'Grade A'}</div>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[9px] uppercase font-bold">Buyer</span>
                      <strong className="text-gray-900 line-clamp-1">{enq.buyer_name}</strong>
                      <div className="text-gray-500">
                        Offered: ₹{enq.offered_price_per_unit}/{enq.unit}
                        {enq.expected_price_per_unit && enq.expected_price_per_unit !== enq.offered_price_per_unit && (
                          <span> (Expected: ₹{enq.expected_price_per_unit})</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[9px] uppercase font-bold">Proposed Delivery</span>
                      <div className="flex items-center gap-1 text-gray-800 font-semibold">
                        <Calendar className="w-3 h-3 text-emerald-700" />
                        <span>{new Date(enq.preferred_sale_date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}</span>
                      </div>
                      <div className="text-gray-500 capitalize">{enq.delivery_mode?.replace('_', ' ')}</div>
                    </div>
                  </div>

                  {/* Buyer Notes / Farmer Notes */}
                  {enq.buyer_response_notes && (
                    <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-950 text-[11px] space-y-0.5">
                      <span className="font-bold text-emerald-800 block text-[10px] uppercase">
                        Buyer Response Note:
                      </span>
                      <p>{enq.buyer_response_notes}</p>
                    </div>
                  )}

                  {enq.farmer_notes && (
                    <div className="text-[11px] text-gray-500 italic">
                      "Farmer Note: {enq.farmer_notes}"
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 bg-gray-50">
          <span>For urgent lot clearance, call the buyer directly from their listing card.</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold hover:bg-gray-100 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default FarmerEnquiriesModal;
