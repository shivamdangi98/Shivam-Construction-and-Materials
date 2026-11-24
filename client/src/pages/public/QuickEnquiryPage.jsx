import React, { useState } from 'react';
import { MessageSquare, CheckCircle, Truck, Phone, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';

export default function QuickEnquiryPage() {
  const { settings, openWhatsApp } = useSettings();
  const [formData, setFormData] = useState({
    customerName: '',
    contactNumber: '',
    email: '',
    material: 'Cement & TMT Steel (Combined Schedule)',
    brand: '',
    quantity: 100,
    unit: 'Bag',
    deliveryLocation: 'Indore',
    notes: ''
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await api.post('/enquiries', formData);
      if (res.success && res.data) {
        setResult(res.data);
        if (res.data.whatsAppUrl) {
          window.open(res.data.whatsAppUrl, '_blank');
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to submit enquiry');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-8 space-y-2">
        <span className="px-3 py-1 bg-construction-100 text-construction-700 text-xs font-bold uppercase rounded-full">
          Instant WhatsApp Handoff
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-navy-950">
          Request Construction Material Quotation
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto">
          Save your requirement to our dispatch database and connect with our sales supervisor on WhatsApp directly.
        </p>
      </div>

      {result ? (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-md text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-black text-navy-950">Enquiry Confirmed & Saved!</h3>
          <p className="text-xs text-slate-500">
            Database Reference ID: <strong className="font-mono text-construction-600 text-sm">#{result.refNumber}</strong>
          </p>
          <div className="bg-slate-50 p-4 rounded-xl text-left text-xs space-y-1.5 border border-slate-200 max-w-md mx-auto">
            <p><strong>Customer:</strong> {result.customerName}</p>
            <p><strong>Status:</strong> <span className="text-emerald-700 font-bold">{result.status}</span></p>
            <p className="text-slate-500 pt-2">
              Our dispatch desk will review current stock and quote discounted rates. Tap below if WhatsApp did not open automatically.
            </p>
          </div>
          <div className="pt-2">
            <a
              href={result.whatsAppUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Launch WhatsApp Chat</span>
            </a>
          </div>
        </div>
      ) : (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  placeholder="e.g. Anand Sharma"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">WhatsApp Mobile Number *</label>
                <input
                  type="tel"
                  required
                  value={formData.contactNumber}
                  onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                  placeholder="e.g. 9826012345"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Material Required *</label>
                <input
                  type="text"
                  required
                  value={formData.material}
                  onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Brand Preference</label>
                <input
                  type="text"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  placeholder="e.g. UltraTech / Tata Tiscon / Ambuja"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Estimated Quantity *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Unit *</label>
                <select
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                >
                  <option value="Bag">Bags</option>
                  <option value="Tonne">Tonne (Steel / Aggregate)</option>
                  <option value="CFT">CFT (Sand / Gitti)</option>
                  <option value="Pieces">Pieces (Bricks / Blocks / Pipes)</option>
                  <option value="Tractor Load">Tractor Load</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Indore Site Location / Area *</label>
              <input
                type="text"
                required
                value={formData.deliveryLocation}
                onChange={(e) => setFormData({ ...formData, deliveryLocation: e.target.value })}
                placeholder="e.g. Scheme 78, Vijay Nagar, Indore"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Additional Project Specifications / Notes</label>
              <textarea
                rows="3"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Tell us about unloading equipment, preferred timing, or multiple phases..."
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-construction-600 hover:bg-construction-500 text-white font-extrabold rounded-xl shadow-md text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{loading ? 'Saving Enquiry...' : 'Save & Open Pre-filled WhatsApp'}</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}