import React, { useState } from 'react';
import { Search, Package, Truck, CheckCircle2, AlertCircle, MessageSquare } from 'lucide-react';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';

const STATUS_STEPS = [
  { key: 'Pending', label: 'Order Received', desc: 'Awaiting Admin Review' },
  { key: 'Customer Contacted', label: 'Admin Contacted', desc: 'Call / Details Confirmed' },
  { key: 'Confirmed', label: 'Confirmed', desc: 'Quotation Approved' },
  { key: 'Dispatched', label: 'Dispatched', desc: 'Truck in Transit' },
  { key: 'Delivered', label: 'Delivered', desc: 'Delivered to Site' }
];

export default function TrackOrderPage() {
  const { openWhatsApp } = useSettings();
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setError(null);
    setOrders(null);

    try {
      const res = await api.get(`/orders/track?query=${encodeURIComponent(searchQuery.trim())}`);
      if (res.success) {
        setOrders(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch order details. Please check your phone or order number.');
    } finally {
      setLoading(false);
    }
  };

  const getStepIndex = (status) => {
    if (status === 'Cancelled') return -1;
    if (status === 'Pending') return 0;
    if (status === 'Customer Contacted') return 1;
    if (status === 'Confirmed' || status === 'Processing' || status === 'Ready for Dispatch') return 2;
    if (status === 'Dispatched') return 3;
    if (status === 'Delivered') return 4;
    return 0;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      {/* Page Header */}
      <div className="text-center space-y-2">
        <span className="px-3 py-1 bg-construction-100 text-construction-700 text-xs font-bold uppercase rounded-full">
          Zero Login • Instant Order Tracking
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-navy-950">
          Track Your Material Consignment
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto">
          Enter the 10-digit phone number you provided during checkout or your Order Reference ID to see live dispatch status.
        </p>
      </div>

      {/* Search Input Box */}
      <form onSubmit={handleSearch} className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            required
            placeholder="Enter your 10-digit Phone (e.g. 9826012345) or Order # (e.g. ORD-IND-...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-construction-500 focus:bg-white focus:outline-none transition"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-navy-950 hover:bg-construction-600 text-white font-bold text-sm rounded-xl transition shadow flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Track Order'}
        </button>
      </form>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results Section */}
      {orders !== null && (
        <div className="space-y-6">
          {orders.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <Package className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">No matching orders found</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                We couldn't find any orders matching "{searchQuery}". Please verify your 10-digit phone number or order number.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => openWhatsApp(`Hello, I would like to inquire about my order placed under ${searchQuery}`)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5 transition"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Ask Admin on WhatsApp</span>
                </button>
              </div>
            </div>
          ) : (
            orders.map((ord) => {
              const currentStep = getStepIndex(ord.orderStatus);
              return (
                <div key={ord.orderNumber} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-6">
                  {/* Order Card Header */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-navy-950 text-base">{ord.orderNumber}</span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-slate-100 text-slate-700">
                          {new Date(ord.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Ordered by <strong>{ord.customerDetails?.name}</strong> • Phone: {ord.customerDetails?.phone}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-black ${
                        ord.orderStatus === 'Delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ord.orderStatus === 'Customer Contacted'
                          ? 'bg-blue-100 text-blue-800'
                          : ord.orderStatus === 'Dispatched'
                          ? 'bg-indigo-100 text-indigo-800'
                          : ord.orderStatus === 'Cancelled'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {ord.orderStatus}
                      </span>
                    </div>
                  </div>

                  {/* Status Timeline */}
                  {ord.orderStatus !== 'Cancelled' ? (
                    <div className="py-2">
                      <div className="grid grid-cols-5 gap-2 text-center">
                        {STATUS_STEPS.map((step, idx) => {
                          const isDone = currentStep >= idx;
                          const isCurrent = currentStep === idx;
                          return (
                            <div key={step.key} className="flex flex-col items-center space-y-1">
                              <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition ${
                                  isDone
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-slate-100 text-slate-400 border border-slate-200'
                                } ${isCurrent ? 'ring-4 ring-emerald-100' : ''}`}
                              >
                                {isDone ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                              </div>
                              <span className={`text-[11px] font-bold ${isDone ? 'text-navy-950' : 'text-slate-400'}`}>
                                {step.label}
                              </span>
                              <span className="text-[9px] text-slate-400 hidden sm:block">
                                {step.desc}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>This order was cancelled. Please contact our Indore office for assistance.</span>
                    </div>
                  )}

                  {/* Order Details & Delivery Site */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl text-xs">
                    <div>
                      <span className="text-slate-400 block mb-1 font-semibold uppercase tracking-wider text-[10px]">Delivery Site Address</span>
                      <p className="font-bold text-slate-800">{ord.deliveryAddress}</p>
                      {ord.preferredDeliveryDate && (
                        <p className="text-slate-500 mt-1">
                          Preferred Date: {new Date(ord.preferredDeliveryDate).toLocaleDateString('en-IN')}
                        </p>
                      )}
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-1 font-semibold uppercase tracking-wider text-[10px]">Consignment Summary</span>
                      <div className="space-y-1">
                        {ord.products?.map((item, i) => (
                          <div key={i} className="flex justify-between text-slate-700">
                            <span>{item.name} ({item.quantity} {item.unit})</span>
                            <span className="font-semibold">₹{item.total?.toLocaleString('en-IN')}</span>
                          </div>
                        ))}
                        <div className="border-t border-slate-200 pt-1 flex justify-between font-black text-navy-950 text-sm">
                          <span>Total Amount:</span>
                          <span>₹{ord.totalAmount?.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Action Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <p className="text-[11px] text-slate-500">
                      Need to discuss site unloading or timing with Admin?
                    </p>
                    <button
                      onClick={() => openWhatsApp(`Hello Shree Construction, regarding my Order ${ord.orderNumber} for ${ord.customerDetails?.name || 'Customer'}: I would like to discuss delivery timing.`)}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp Admin</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
