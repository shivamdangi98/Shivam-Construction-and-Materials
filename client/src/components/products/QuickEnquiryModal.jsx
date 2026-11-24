import React, { useState } from 'react';
import { X, MessageSquare, CheckCircle, AlertCircle, Truck } from 'lucide-react';
import api from '../../services/api';

export default function QuickEnquiryModal({ isOpen, onClose, preselectedProduct }) {
  const [formData, setFormData] = useState({
    customerName: '',
    contactNumber: '',
    email: '',
    material: preselectedProduct ? preselectedProduct.name : '',
    brand: preselectedProduct ? preselectedProduct.brand : '',
    quantity: preselectedProduct ? preselectedProduct.minimumOrderQuantity || 10 : 50,
    unit: preselectedProduct ? preselectedProduct.unit : 'Bag',
    requiredDate: '',
    deliveryLocation: 'Indore (Area/Site Location)',
    notes: ''
  });

  const [loading, setLoading] = useState(false);
  const [successResult, setSuccessResult] = useState(null);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        productId: preselectedProduct?._id || undefined
      };
      const res = await api.post('/enquiries', payload);

      if (res.success && res.data) {
        setSuccessResult(res.data);
        if (res.data.whatsAppUrl) {
          window.open(res.data.whatsAppUrl, '_blank');
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to submit enquiry. Please try calling directly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-navy-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative border border-slate-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        {successResult ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-navy-950">Enquiry Saved in Database!</h3>
            <p className="text-xs text-slate-600 max-w-sm mx-auto">
              Reference ID: <strong className="font-mono text-construction-600 text-sm">#{successResult.refNumber}</strong>
            </p>
            <div className="bg-slate-50 p-4 rounded-xl text-left text-xs space-y-2 border border-slate-200">
              <p className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                <Truck className="w-4 h-4" />
                <span>Our Indore dispatch team has received your enquiry.</span>
              </p>
              <p className="text-slate-500">
                WhatsApp has been launched with your enquiry summary. Please tap <strong>Send</strong> in WhatsApp to verify delivery schedule directly.
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <a
                href={successResult.whatsAppUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Open WhatsApp Again</span>
              </a>
              <button
                onClick={onClose}
                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-sm transition"
              >
                Close Window
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2.5 mb-1 text-construction-600">
              <MessageSquare className="w-5 h-5" />
              <h3 className="text-lg font-extrabold text-navy-950">Request Material Quotation</h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Get best site delivery rates in Indore. Enquiry is stored securely and sent directly to our dispatch WhatsApp.
            </p>

            {error && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Your Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    placeholder="e.g. Ramesh Patel"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mobile Number (WhatsApp) *</label>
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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Material / Product *</label>
                  <input
                    type="text"
                    required
                    value={formData.material}
                    onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                    placeholder="e.g. UltraTech Super Cement"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Brand Preference</label>
                  <input
                    type="text"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    placeholder="e.g. UltraTech / Tata Tiscon"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Quantity Required *</label>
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
                    <option value="Bag">Bags (50 Kg)</option>
                    <option value="Tonne">Tonne (Metric Ton)</option>
                    <option value="CFT">CFT (Cubic Feet)</option>
                    <option value="Pieces">Pieces</option>
                    <option value="Tractor Load">Tractor Load</option>
                    <option value="Bundle">Bundle</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Indore Delivery Site Address *</label>
                <input
                  type="text"
                  required
                  value={formData.deliveryLocation}
                  onChange={(e) => setFormData({ ...formData, deliveryLocation: e.target.value })}
                  placeholder="e.g. Plot 12, Silicon City, Rau, Indore"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Additional Notes / Unloading Request</label>
                <textarea
                  rows="2"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="e.g. Need morning delivery; site has wide road access."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-construction-600 hover:bg-construction-500 text-white font-extrabold rounded-xl shadow-md text-sm flex items-center justify-center gap-2 transition"
              >
                {loading ? 'Saving Enquiry...' : 'Save & Open WhatsApp Quotation'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}