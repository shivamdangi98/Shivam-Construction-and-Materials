import React, { useState, useEffect } from 'react';
import { ShoppingCart, Search, Truck, Check, AlertCircle } from 'lucide-react';
import api from '../../services/api';

export default function OrderManagementPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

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
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await api.patch(`/orders/${id}/status`, { orderStatus: newStatus });
      fetchOrders();
    } catch (err) {
      alert(err.message || 'Failed to update order status');
    }
  };

  const filteredOrders = orders.filter(o =>
    o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
    o.customerDetails?.name.toLowerCase().includes(search.toLowerCase()) ||
    o.customerDetails?.phone.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-navy-950">Customer Orders & Dispatch</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage material order fulfillment, transit, and delivery statuses</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {['All', 'Pending', 'Confirmed', 'Processing', 'Dispatched', 'Delivered', 'Cancelled'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                statusFilter === s ? 'bg-navy-950 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-3">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by order #, customer name, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs focus:outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[11px]">
              <tr>
                <th className="p-4">Order Ref #</th>
                <th className="p-4">Customer Details</th>
                <th className="p-4">Items Consignment</th>
                <th className="p-4">Total (₹)</th>
                <th className="p-4">Delivery Site</th>
                <th className="p-4">Order Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-slate-400">Loading orders...</td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-slate-500">No orders match filter.</td>
                </tr>
              ) : (
                filteredOrders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-slate-50/70 transition">
                    <td className="p-4">
                      <span className="font-mono font-bold text-navy-950 block">{ord.orderNumber}</span>
                      <span className="text-[11px] text-slate-400">{new Date(ord.createdAt).toLocaleDateString('en-IN')}</span>
                    </td>
                    <td className="p-4">
                      <strong className="block text-slate-900">{ord.customerDetails?.name}</strong>
                      <span className="text-slate-500">{ord.customerDetails?.phone}</span>
                    </td>
                    <td className="p-4 space-y-0.5">
                      {ord.products?.map((p, i) => (
                        <div key={i} className="text-slate-700">
                          {p.name} <strong className="text-slate-900">({p.quantity} {p.unit})</strong>
                        </div>
                      ))}
                    </td>
                    <td className="p-4 font-black text-navy-950">
                      ₹{ord.totalAmount?.toLocaleString('en-IN')}
                    </td>
                    <td className="p-4 text-slate-600 max-w-[200px] truncate" title={ord.deliveryAddress}>
                      {ord.deliveryAddress}
                    </td>
                    <td className="p-4">
                      <select
                        value={ord.orderStatus}
                        onChange={(e) => handleUpdateStatus(ord._id, e.target.value)}
                        className="p-1 bg-slate-50 border border-slate-200 rounded font-bold text-xs"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Processing">Processing</option>
                        <option value="Ready for Dispatch">Ready for Dispatch</option>
                        <option value="Dispatched">Dispatched</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}