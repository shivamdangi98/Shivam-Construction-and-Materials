import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  Search, 
  Truck, 
  Check, 
  AlertCircle, 
  PhoneCall, 
  MessageSquare, 
  Eye, 
  X, 
  Clock, 
  FileText, 
  CheckCircle2, 
  MapPin, 
  Calendar,
  Building,
  Save,
  Send
} from 'lucide-react';
import api from '../../services/api';

export default function OrderManagementPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [resendingSms, setResendingSms] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const q = statusFilter !== 'All' ? `?status=${statusFilter}` : '';
      const res = await api.get(`/orders${q}`);
      if (res.success) setOrders(res.data);
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, newStatus, customNotes = null) => {
    try {
      const payload = { orderStatus: newStatus };
      if (customNotes !== null) payload.adminNotes = customNotes;

      const res = await api.patch(`/orders/${id}/status`, payload);
      if (res.success) {
        if (selectedOrder && selectedOrder._id === id) {
          setSelectedOrder(res.data);
        }
        fetchOrders();
        if (newStatus === 'Delivered') {
          alert('Order marked as DELIVERED! Automatic confirmation SMS dispatched to customer phone.');
        }
      }
    } catch (err) {
      alert(err.message || 'Failed to update order status');
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedOrder) return;
    setSavingNotes(true);
    try {
      const res = await api.patch(`/orders/${selectedOrder._id}/status`, {
        adminNotes
      });
      if (res.success) {
        setSelectedOrder(res.data);
        fetchOrders();
        alert('Admin analysis notes saved successfully.');
      }
    } catch (err) {
      alert(err.message || 'Failed to save notes');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleResendDeliverySms = async (id) => {
    setResendingSms(true);
    try {
      const res = await api.post(`/orders/${id}/resend-sms`);
      if (res.success) {
        alert('Delivery confirmation SMS resent successfully to customer phone.');
        fetchOrders();
        if (selectedOrder && selectedOrder._id === id) {
          const updated = await api.get(`/orders/${id}`);
          if (updated.success) setSelectedOrder(updated.data);
        }
      }
    } catch (err) {
      alert(err.message || 'Failed to resend delivery SMS');
    } finally {
      setResendingSms(false);
    }
  };

  const openAnalysisModal = (order) => {
    setSelectedOrder(order);
    setAdminNotes(order.adminNotes || '');
    setModalOpen(true);
  };

  const filteredOrders = orders.filter(o =>
    o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
    o.customerDetails?.name.toLowerCase().includes(search.toLowerCase()) ||
    o.customerDetails?.phone.includes(search) ||
    (o.customerDetails?.companyName && o.customerDetails.companyName.toLowerCase().includes(search.toLowerCase()))
  );

  const pendingCount = orders.filter(o => o.orderStatus === 'Pending').length;
  const contactedCount = orders.filter(o => o.orderStatus === 'Customer Contacted').length;
  const inTransitCount = orders.filter(o => o.orderStatus === 'Dispatched').length;
  const deliveredCount = orders.filter(o => o.orderStatus === 'Delivered').length;

  return (
    <div className="space-y-6">
      {/* Top Header & Fast KPI Cards */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-navy-950">Customer Orders & Lead Analysis</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Review buyer requirements, call customers directly, discuss delivery scheduling & manage dispatch
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-xl text-xs font-bold text-amber-800 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
            <span>{pendingCount} Pending Analysis</span>
          </div>
          <div className="px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-xl text-xs font-bold text-blue-800 flex items-center gap-1.5">
            <PhoneCall className="w-3.5 h-3.5 text-blue-600" />
            <span>{contactedCount} Contacted</span>
          </div>
          <div className="px-3 py-1.5 bg-indigo-50 border border-indigo-200 rounded-xl text-xs font-bold text-indigo-800 flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 text-indigo-600" />
            <span>{inTransitCount} In Transit</span>
          </div>
          <div className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>{deliveredCount} Delivered (SMS Sent)</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by order #, customer name, phone, or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-construction-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {['All', 'Pending', 'Customer Contacted', 'Confirmed', 'Ready for Dispatch', 'Dispatched', 'Delivered', 'Cancelled'].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                  statusFilter === s ? 'bg-navy-950 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[11px]">
              <tr>
                <th className="p-4">Order Ref #</th>
                <th className="p-4">Customer & Contact</th>
                <th className="p-4">Items Consignment</th>
                <th className="p-4">Total (₹)</th>
                <th className="p-4">Delivery Site</th>
                <th className="p-4">Order Status</th>
                <th className="p-4 text-center">Analyze / Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-slate-400">Loading incoming orders...</td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-slate-500">No orders found matching the filter.</td>
                </tr>
              ) : (
                filteredOrders.map((ord) => {
                  const phone = ord.customerDetails?.phone;
                  const name = ord.customerDetails?.name;
                  const whatsappMsg = encodeURIComponent(
                    `Hello ${name}, Shree Construction regarding your Order ${ord.orderNumber}. We are processing your consignment and would like to confirm site delivery timing in Indore.`
                  );

                  return (
                    <tr key={ord._id} className="hover:bg-slate-50/70 transition">
                      {/* Order Reference */}
                      <td className="p-4">
                        <span className="font-mono font-black text-navy-950 block">{ord.orderNumber}</span>
                        <span className="text-[11px] text-slate-400">{new Date(ord.createdAt).toLocaleDateString('en-IN')}</span>
                        {ord.deliverySmsSent && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 mt-1">
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span>SMS Delivered</span>
                          </span>
                        )}
                      </td>

                      {/* Customer & Quick Contact */}
                      <td className="p-4 space-y-1">
                        <div>
                          <strong className="block text-slate-900 text-sm">{name}</strong>
                          {ord.customerDetails?.companyName && (
                            <span className="text-[11px] text-slate-500 flex items-center gap-1 font-medium">
                              <Building className="w-3 h-3 text-slate-400" />
                              {ord.customerDetails.companyName}
                            </span>
                          )}
                        </div>

                        {/* Direct Call & WhatsApp Buttons */}
                        <div className="flex items-center gap-2 pt-0.5">
                          <a
                            href={`tel:${phone}`}
                            className="px-2 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 rounded font-bold text-[11px] flex items-center gap-1 transition"
                            title="Call customer directly"
                          >
                            <PhoneCall className="w-3 h-3 text-emerald-600" />
                            <span>{phone}</span>
                          </a>
                          <a
                            href={`https://wa.me/91${phone}?text=${whatsappMsg}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 rounded transition"
                            title="Open WhatsApp chat"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </td>

                      {/* Consignment Items */}
                      <td className="p-4 space-y-0.5">
                        {ord.products?.map((p, i) => (
                          <div key={i} className="text-slate-700">
                            {p.name} <strong className="text-slate-900">({p.quantity} {p.unit})</strong>
                          </div>
                        ))}
                      </td>

                      {/* Total Amount */}
                      <td className="p-4 font-black text-navy-950 text-sm">
                        ₹{ord.totalAmount?.toLocaleString('en-IN')}
                      </td>

                      {/* Delivery Site */}
                      <td className="p-4 text-slate-600 max-w-[180px] truncate" title={ord.deliveryAddress}>
                        {ord.deliveryAddress}
                      </td>

                      {/* Status Dropdown */}
                      <td className="p-4">
                        <select
                          value={ord.orderStatus}
                          onChange={(e) => handleUpdateStatus(ord._id, e.target.value)}
                          className={`p-1.5 rounded font-bold text-xs border ${
                            ord.orderStatus === 'Customer Contacted'
                              ? 'bg-blue-50 border-blue-200 text-blue-800'
                              : ord.orderStatus === 'Delivered'
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : ord.orderStatus === 'Dispatched'
                              ? 'bg-indigo-50 border-indigo-200 text-indigo-800'
                              : ord.orderStatus === 'Cancelled'
                              ? 'bg-rose-50 border-rose-200 text-rose-800'
                              : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        >
                          <option value="Pending">Pending Analysis</option>
                          <option value="Customer Contacted">Customer Contacted</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Processing">Processing</option>
                          <option value="Ready for Dispatch">Ready for Dispatch</option>
                          <option value="Dispatched">Dispatched</option>
                          <option value="Delivered">Delivered (Auto SMS)</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>

                      {/* Analyze & Details Button */}
                      <td className="p-4 text-center">
                        <button
                          onClick={() => openAnalysisModal(ord)}
                          className="px-3 py-1.5 bg-navy-950 hover:bg-construction-600 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 mx-auto transition shadow-sm"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Analyze Details</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Analysis & Customer Contact Modal */}
      {modalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8">
            {/* Modal Header */}
            <div className="p-5 bg-navy-950 text-white flex justify-between items-center">
              <div>
                <span className="text-xs uppercase tracking-wider text-construction-400 font-bold block">
                  Admin Lead & Order Analysis
                </span>
                <h2 className="text-lg font-black font-mono">{selectedOrder.orderNumber}</h2>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-2 text-slate-400 hover:text-white rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto text-xs">
              {/* Delivery SMS Status Banner */}
              {selectedOrder.deliverySmsSent && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <span className="font-extrabold text-emerald-900 flex items-center gap-1.5 text-xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Official Delivery SMS Delivered to {selectedOrder.customerDetails?.phone}</span>
                    </span>
                    <span className="text-[11px] text-emerald-700">
                      Sent at: {new Date(selectedOrder.deliverySmsSentAt).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-emerald-200 text-slate-800 font-mono text-[11px] leading-relaxed">
                    {selectedOrder.deliverySmsMessage}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      onClick={() => handleResendDeliverySms(selectedOrder._id)}
                      disabled={resendingSms}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 transition disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{resendingSms ? 'Resending...' : 'Resend SMS to Mobile'}</span>
                    </button>
                    <button
                      onClick={() => {
                        const msg = encodeURIComponent(selectedOrder.deliverySmsMessage);
                        window.open(`https://wa.me/91${selectedOrder.customerDetails?.phone}?text=${msg}`, '_blank');
                      }}
                      className="px-3 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-lg font-bold text-xs flex items-center gap-1.5 transition"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Send Receipt on WhatsApp</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Customer Contact & Call Action Bar */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Buyer Details</span>
                  <h3 className="text-base font-extrabold text-navy-950">{selectedOrder.customerDetails?.name}</h3>
                  <div className="text-slate-600 mt-0.5 space-y-0.5">
                    {selectedOrder.customerDetails?.companyName && (
                      <p>Company: <strong>{selectedOrder.customerDetails.companyName}</strong></p>
                    )}
                    {selectedOrder.customerDetails?.gstNumber && (
                      <p>GST: <strong>{selectedOrder.customerDetails.gstNumber}</strong></p>
                    )}
                    {selectedOrder.customerDetails?.email && (
                      <p>Email: {selectedOrder.customerDetails.email}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`tel:${selectedOrder.customerDetails?.phone}`}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-2 transition shadow-sm"
                  >
                    <PhoneCall className="w-4 h-4" />
                    <span>Call Customer ({selectedOrder.customerDetails?.phone})</span>
                  </a>
                  <a
                    href={`https://wa.me/91${selectedOrder.customerDetails?.phone}?text=${encodeURIComponent(
                      `Hello ${selectedOrder.customerDetails?.name}, Shree Construction regarding your Order ${selectedOrder.orderNumber}. We have reviewed your materials list.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold rounded-xl flex items-center gap-1.5 transition"
                  >
                    <MessageSquare className="w-4 h-4 text-emerald-600" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Delivery Site Location & Customer Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                    Indore Delivery Site Address
                  </span>
                  <p className="font-bold text-slate-800 text-sm flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 text-construction-500 shrink-0 mt-0.5" />
                    <span>{selectedOrder.deliveryAddress}</span>
                  </p>
                  {selectedOrder.preferredDeliveryDate && (
                    <p className="text-slate-500 flex items-center gap-1.5 pt-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Preferred Date: {new Date(selectedOrder.preferredDeliveryDate).toLocaleDateString('en-IN')}</span>
                    </p>
                  )}
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                    Customer Unloading Notes
                  </span>
                  <p className="text-slate-700 font-medium">
                    {selectedOrder.notes || 'No special site instructions provided by buyer.'}
                  </p>
                </div>
              </div>

              {/* Material Items Consignment Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="bg-slate-100 p-3 font-bold text-navy-950 flex justify-between items-center">
                  <span>Ordered Material Items</span>
                  <span className="text-[11px] text-slate-500">
                    Payment Mode: <strong>{selectedOrder.paymentStatus}</strong>
                  </span>
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold text-[10px] uppercase">
                    <tr>
                      <th className="p-3">Material Name</th>
                      <th className="p-3">Rate Snapshot</th>
                      <th className="p-3">Quantity</th>
                      <th className="p-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedOrder.products?.map((item, idx) => (
                      <tr key={idx}>
                        <td className="p-3 font-bold text-slate-800">{item.name}</td>
                        <td className="p-3 text-slate-600">₹{item.priceSnapshot} / {item.unit}</td>
                        <td className="p-3 font-bold text-navy-950">{item.quantity} {item.unit}</td>
                        <td className="p-3 text-right font-black text-slate-900">₹{item.total?.toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-50 font-bold border-t border-slate-200">
                    <tr>
                      <td colSpan="3" className="p-3 text-right text-slate-500">Delivery Charges:</td>
                      <td className="p-3 text-right text-slate-900">₹{selectedOrder.deliveryCharges || 0}</td>
                    </tr>
                    <tr className="text-sm font-black text-navy-950 border-t border-slate-200">
                      <td colSpan="3" className="p-3 text-right">Grand Total:</td>
                      <td className="p-3 text-right text-construction-600">₹{selectedOrder.totalAmount?.toLocaleString('en-IN')}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Status Workflow Actions */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                    Update Dispatch Stage
                  </span>
                  {selectedOrder.contactedAt && (
                    <span className="text-[11px] text-blue-700 font-semibold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Customer Contacted on {new Date(selectedOrder.contactedAt).toLocaleString('en-IN')}</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleUpdateStatus(selectedOrder._id, 'Customer Contacted')}
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition ${
                      selectedOrder.orderStatus === 'Customer Contacted'
                        ? 'bg-blue-600 text-white'
                        : 'bg-blue-100 hover:bg-blue-200 text-blue-800'
                    }`}
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Mark Customer Contacted</span>
                  </button>

                  <button
                    onClick={() => handleUpdateStatus(selectedOrder._id, 'Confirmed')}
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition ${
                      selectedOrder.orderStatus === 'Confirmed'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Confirm Order</span>
                  </button>

                  <button
                    onClick={() => handleUpdateStatus(selectedOrder._id, 'Dispatched')}
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition ${
                      selectedOrder.orderStatus === 'Dispatched'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-indigo-100 hover:bg-indigo-200 text-indigo-800'
                    }`}
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Dispatch Consignment</span>
                  </button>

                  <button
                    onClick={() => handleUpdateStatus(selectedOrder._id, 'Delivered')}
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition ${
                      selectedOrder.orderStatus === 'Delivered'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Mark Delivered & Send SMS</span>
                  </button>

                  <button
                    onClick={() => handleUpdateStatus(selectedOrder._id, 'Cancelled')}
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition ${
                      selectedOrder.orderStatus === 'Cancelled'
                        ? 'bg-rose-600 text-white'
                        : 'bg-rose-100 hover:bg-rose-200 text-rose-800'
                    }`}
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Cancel Order</span>
                  </button>
                </div>
              </div>

              {/* Admin Call Discussion & Internal Analysis Notes */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="font-bold text-navy-950 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-construction-500" />
                    <span>Admin Call Discussion & Analysis Notes</span>
                  </label>
                  <span className="text-[11px] text-slate-400">Internal only (not visible to customer)</span>
                </div>
                <textarea
                  rows="3"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Record customer discussion (e.g. Called customer at 3:15 PM, verified 200 bags UltraTech, agreed to deliver tomorrow 9 AM at Vijay Nagar site. Site has 10-wheeler access)."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-construction-500 focus:bg-white focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    onClick={handleSaveNotes}
                    disabled={savingNotes}
                    className="px-4 py-2 bg-navy-950 hover:bg-construction-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingNotes ? 'Saving...' : 'Save Notes'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
