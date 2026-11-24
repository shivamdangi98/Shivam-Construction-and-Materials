import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, MessageSquare, Clock, User, Phone, MapPin, CheckCircle, Package } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export function CustomerDashboardPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes, enqRes] = await Promise.all([
          api.get('/orders/my'),
          api.get('/enquiries/my')
        ]);
        if (ordersRes.success) setOrders(ordersRes.data);
        if (enqRes.success) setEnquiries(enqRes.data);
      } catch (err) {
        console.error('Failed to load customer profile data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-navy-900 text-white rounded-2xl flex items-center justify-center font-black text-xl">
            {user?.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-construction-600">Customer Account</span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-navy-950">{user?.name}</h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
              <span>{user?.email}</span>
              <span>•</span>
              <span>{user?.phone}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Link
            to="/products"
            className="px-4 py-2 bg-construction-600 hover:bg-construction-500 text-white rounded-xl text-xs font-bold transition"
          >
            Order New Materials
          </Link>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400">Total Material Orders</span>
            <strong className="block text-2xl font-black text-navy-950 mt-1">{orders.length}</strong>
          </div>
          <div className="w-10 h-10 bg-navy-100 text-navy-900 rounded-xl flex items-center justify-center">
            <ShoppingCart className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400">Quotations / Enquiries</span>
            <strong className="block text-2xl font-black text-navy-950 mt-1">{enquiries.length}</strong>
          </div>
          <div className="w-10 h-10 bg-construction-100 text-construction-600 rounded-xl flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-slate-100">
          <h2 className="font-extrabold text-base text-navy-950">Recent Orders</h2>
          <Link to="/customer/orders" className="text-xs font-bold text-construction-600 hover:underline">
            View All Orders
          </Link>
        </div>

        {loading ? (
          <p className="text-xs text-slate-400 py-4 text-center">Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-500">
            You haven't placed any orders yet.{' '}
            <Link to="/products" className="text-construction-600 font-bold hover:underline">
              Browse materials
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {orders.slice(0, 3).map((ord) => (
              <div key={ord._id} className="py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-mono font-bold text-navy-950">{ord.orderNumber}</span>
                  <p className="text-slate-400 mt-0.5">{new Date(ord.createdAt).toLocaleDateString('en-IN')}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-black text-navy-950">₹{ord.totalAmount?.toLocaleString('en-IN')}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                    {ord.orderStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Enquiries */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="font-extrabold text-base text-navy-950 pb-3 border-b border-slate-100">
          Recent Material Quotation Requests
        </h2>

        {loading ? (
          <p className="text-xs text-slate-400 py-4 text-center">Loading enquiries...</p>
        ) : enquiries.length === 0 ? (
          <p className="text-center py-6 text-xs text-slate-500">No quotation requests submitted yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {enquiries.slice(0, 3).map((enq) => (
              <div key={enq._id} className="py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
                <div>
                  <strong className="block text-slate-900">{enq.material}</strong>
                  <span className="text-slate-500">{enq.quantity} {enq.unit} • {enq.deliveryLocation}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 bg-construction-50 text-construction-700 rounded text-[10px] font-bold">
                    {enq.status}
                  </span>
                  {enq.whatsappUrlGenerated && (
                    <a
                      href={enq.whatsappUrlGenerated}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 bg-emerald-600 text-white rounded text-[11px] font-bold"
                    >
                      WhatsApp
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function CustomerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/orders/my');
        if (res.success) setOrders(res.data);
      } catch (err) {
        console.error('Failed to load orders', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950">My Material Orders</h1>
        <p className="text-xs text-slate-500 mt-1">Track site deliveries and review invoiced consignments</p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-xs text-slate-400">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200">
          <p className="text-sm font-bold text-navy-950">You have not submitted any orders yet.</p>
          <Link to="/products" className="inline-block mt-3 px-4 py-2 bg-navy-900 text-white rounded-lg text-xs font-bold">
            Browse Construction Catalog
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div key={ord._id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
                <div>
                  <span className="font-mono font-bold text-navy-950 text-sm">{ord.orderNumber}</span>
                  <span className="text-xs text-slate-400 ml-2">{new Date(ord.createdAt).toLocaleDateString('en-IN')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-medium">Status:</span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-navy-100 text-navy-900">
                    {ord.orderStatus}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                {ord.products?.map((p, idx) => (
                  <div key={idx} className="flex justify-between py-1 text-slate-700">
                    <span>{p.name} ({p.quantity} {p.unit})</span>
                    <strong className="text-navy-950">₹{p.total?.toLocaleString('en-IN')}</strong>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs gap-2">
                <span className="text-slate-500">
                  Site: <strong>{ord.deliveryAddress}</strong>
                </span>
                <div>
                  <span className="text-slate-500 mr-2">Total Amount:</span>
                  <strong className="text-base font-black text-construction-600">
                    ₹{ord.totalAmount?.toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}