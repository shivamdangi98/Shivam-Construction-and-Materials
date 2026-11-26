import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, CheckCircle2, AlertCircle, ShieldCheck, MessageSquare, Search } from 'lucide-react';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

export default function CheckoutPage() {
  const { cartItems, subtotal, deliveryCharges, totalAmount, clearCart } = useCart();
  const { user } = useAuth();
  const { settings, openWhatsApp } = useSettings();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    companyName: '',
    gstNumber: '',
    address: '',
    city: 'Indore',
    pinCode: '452010',
    preferredDeliveryDate: '',
    notes: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [placedOrder, setPlacedOrder] = useState(null);

  if (cartItems.length === 0 && !placedOrder) {
    navigate('/cart');
    return null;
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const itemsPayload = cartItems.map((item) => ({
        productId: item.product._id,
        quantity: item.quantity,
        name: item.product.name
      }));

      const payload = {
        customerDetails: {
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          companyName: formData.companyName,
          gstNumber: formData.gstNumber,
          address: formData.address,
          city: formData.city,
          pinCode: formData.pinCode
        },
        items: itemsPayload,
        deliveryAddress: `${formData.address}, ${formData.city} - ${formData.pinCode}`,
        preferredDeliveryDate: formData.preferredDeliveryDate || undefined,
        notes: formData.notes
      };

      const res = await api.post('/orders', payload);
      if (res.success && res.data) {
        setPlacedOrder(res.data);
        clearCart();
      }
    } catch (err) {
      setError(err.message || 'Failed to place order. Check product stock or address.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      {placedOrder ? (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-md text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-navy-950">Order Received Successfully!</h2>
          <p className="text-xs text-slate-500">
            Order Reference: <strong className="font-mono text-construction-600 text-sm">{placedOrder.orderNumber}</strong>
          </p>

          <div className="bg-slate-50 p-4 rounded-xl text-left text-xs space-y-2 max-w-md mx-auto border border-slate-200">
            <div className="flex justify-between">
              <span className="text-slate-500">Total Payable:</span>
              <strong className="text-navy-950 text-sm">₹{placedOrder.totalAmount?.toLocaleString('en-IN')}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Mode:</span>
              <span className="font-bold text-slate-800">{placedOrder.paymentStatus}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Delivery Address:</span>
              <span className="text-slate-800 text-right max-w-[200px] truncate">{placedOrder.deliveryAddress}</span>
            </div>
          </div>

          <p className="text-xs text-slate-600 max-w-md mx-auto bg-amber-50 p-3 rounded-xl border border-amber-200">
            Our Admin will analyze your consignment details and call you on <strong>{placedOrder.customerDetails?.phone}</strong> within 15–30 minutes to confirm delivery timing, quantity & final pricing.
          </p>

          <div className="pt-4 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => openWhatsApp(`Hello Shree Construction, I just placed Order ${placedOrder.orderNumber} for ${placedOrder.customerDetails?.name}. Please confirm dispatch schedule.`)}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-sm"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp Admin Now</span>
            </button>
            <button
              onClick={() => navigate('/track-order')}
              className="px-5 py-2.5 bg-navy-950 hover:bg-construction-600 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-sm"
            >
              <Search className="w-4 h-4" />
              <span>Track Order Live</span>
            </button>
            <button
              onClick={() => navigate('/')}
              className="px-4 py-2.5 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-xl text-xs font-bold transition"
            >
              Back to Materials
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950">Checkout / Order Request</h1>
            <p className="text-xs text-slate-500 mt-1">Provide your site address in Indore for direct delivery confirmation</p>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            {/* Customer & Address Form */}
            <div className="md:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-bold text-sm text-navy-950 border-b border-slate-100 pb-2">
                1. Delivery & Contact Details
              </h3>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Contact Phone *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Company / Project Name (Optional)</label>
                  <input
                    type="text"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    placeholder="e.g. Sharma Builders & Infra"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">GST Number (Optional)</label>
                  <input
                    type="text"
                    value={formData.gstNumber}
                    onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value })}
                    placeholder="23AAAAA0000A1Z5"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500 uppercase"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="block font-semibold text-slate-700 mb-1">Indore Site Address / Landmark *</label>
                <textarea
                  rows="2"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="e.g. Plot No. 24, Near Silicon City Main Gate, Rau Bypass"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    readOnly
                    value="Indore"
                    className="w-full p-2.5 bg-slate-100 border border-slate-200 rounded-lg text-slate-600 font-semibold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">PIN Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.pinCode}
                    onChange={(e) => setFormData({ ...formData, pinCode: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="block font-semibold text-slate-700 mb-1">Preferred Delivery Date</label>
                <input
                  type="date"
                  value={formData.preferredDeliveryDate}
                  onChange={(e) => setFormData({ ...formData, preferredDeliveryDate: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                />
              </div>

              <div className="text-xs">
                <label className="block font-semibold text-slate-700 mb-1">Site Unloading Notes</label>
                <input
                  type="text"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="e.g. Unloading labor required / wide road access"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                />
              </div>
            </div>

            {/* Order Review Box */}
            <div className="md:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-bold text-sm text-navy-950 border-b border-slate-100 pb-2">
                2. Order Breakdown
              </h3>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <div key={item.product._id} className="flex justify-between text-xs py-1 border-b border-slate-50">
                    <div>
                      <strong className="block text-slate-800">{item.product.name}</strong>
                      <span className="text-slate-400">{item.quantity} {item.product.unit} × ₹{item.product.price}</span>
                    </div>
                    <span className="font-bold text-navy-950">₹{(item.product.price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
                <div className="flex justify-between">
                  <span className="text-slate-500">Subtotal:</span>
                  <strong className="text-slate-800">₹{subtotal.toLocaleString('en-IN')}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Delivery Fee:</span>
                  <span className="text-emerald-700 font-bold">
                    {deliveryCharges === 0 ? 'FREE' : `₹${deliveryCharges}`}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200 text-sm">
                  <span className="font-bold text-navy-950">Grand Total:</span>
                  <span className="font-black text-construction-600 text-lg">₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-[11px] space-y-1">
                <p className="font-bold">Payment Method: Cash on Delivery / RTGS on Site Dispatch</p>
                <p>Weighbridge slip and material test certification handed at the time of delivery.</p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-construction-600 hover:bg-construction-500 text-white font-extrabold rounded-xl shadow-md text-xs uppercase tracking-wider transition"
              >
                {loading ? 'Submitting Order...' : 'Confirm & Place Order Request'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}