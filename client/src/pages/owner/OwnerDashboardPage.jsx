import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Package, 
  ShoppingCart, 
  MessageSquare, 
  TrendingUp, 
  AlertTriangle, 
  Users, 
  CheckCircle2, 
  Clock, 
  ArrowUpRight 
} from 'lucide-react';
import api from '../../services/api';

export default function OwnerDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/analytics/summary');
      if (res.success && res.data) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load owner dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="w-10 h-10 border-4 border-construction-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500 mt-3 font-semibold">Loading real-time business metrics...</p>
      </div>
    );
  }

  const metrics = data?.metrics || {};
  const recentOrders = data?.recentOrders || [];
  const recentEnquiries = data?.recentEnquiries || [];

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <span className="text-[11px] font-bold text-construction-600 uppercase tracking-widest">
            Executive Summary
          </span>
          <h1 className="text-2xl font-black text-navy-950 mt-0.5">Business Command Center</h1>
          <p className="text-xs text-slate-500">Live operational overview for Shree Ram Construction Materials</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/owner/products"
            className="px-4 py-2 bg-navy-950 hover:bg-navy-900 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5"
          >
            <Package className="w-4 h-4" />
            <span>Manage Products</span>
          </Link>
          <Link
            to="/owner/enquiries"
            className="px-4 py-2 bg-construction-600 hover:bg-construction-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5"
          >
            <MessageSquare className="w-4 h-4" />
            <span>View Enquiries</span>
          </Link>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Orders */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold">Total Orders</span>
            <ShoppingCart className="w-4 h-4 text-navy-900" />
          </div>
          <strong className="block text-2xl font-black text-navy-950">{metrics.totalOrders || 0}</strong>
          <span className="text-[11px] text-amber-600 font-semibold">{metrics.pendingOrders || 0} Pending Dispatch</span>
        </div>

        {/* Total Revenue */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold">Revenue</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <strong className="block text-2xl font-black text-navy-950">₹{(metrics.totalRevenue || 0).toLocaleString('en-IN')}</strong>
          <span className="text-[11px] text-emerald-600 font-semibold">Active Consignments</span>
        </div>

        {/* Customer Enquiries */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold">Material Enquiries</span>
            <MessageSquare className="w-4 h-4 text-construction-600" />
          </div>
          <strong className="block text-2xl font-black text-navy-950">{metrics.totalEnquiries || 0}</strong>
          <span className="text-[11px] text-construction-600 font-semibold">{metrics.newEnquiries || 0} Unquoted / New</span>
        </div>

        {/* Catalog & Low Stock */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold">Catalog Materials</span>
            <Package className="w-4 h-4 text-navy-900" />
          </div>
          <strong className="block text-2xl font-black text-navy-950">{metrics.totalProducts || 0}</strong>
          {metrics.lowStockProducts > 0 ? (
            <span className="text-[11px] text-rose-600 font-bold flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> {metrics.lowStockProducts} Low Stock Items
            </span>
          ) : (
            <span className="text-[11px] text-emerald-600 font-semibold">Stock Levels Healthy</span>
          )}
        </div>
      </div>

      {/* Two Column Section: Recent Orders & Recent Enquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <h3 className="font-extrabold text-sm text-navy-950 flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-construction-600" />
              <span>Recent Customer Orders</span>
            </h3>
            <Link to="/owner/orders" className="text-xs font-bold text-construction-600 hover:underline">
              View All
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No orders recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentOrders.map((ord) => (
                <div key={ord._id} className="py-3 flex items-center justify-between text-xs gap-3">
                  <div>
                    <span className="font-mono font-bold text-navy-950 block">{ord.orderNumber}</span>
                    <span className="text-slate-500">{ord.customerDetails?.name} • {ord.customerDetails?.phone}</span>
                  </div>
                  <div className="text-right">
                    <strong className="block text-navy-950 font-black">₹{ord.totalAmount?.toLocaleString('en-IN')}</strong>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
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
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <h3 className="font-extrabold text-sm text-navy-950 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-construction-600" />
              <span>Latest Customer Enquiries</span>
            </h3>
            <Link to="/owner/enquiries" className="text-xs font-bold text-construction-600 hover:underline">
              View All
            </Link>
          </div>

          {recentEnquiries.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No customer enquiries received yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentEnquiries.map((enq) => (
                <div key={enq._id} className="py-3 flex items-center justify-between text-xs gap-3">
                  <div>
                    <strong className="text-slate-900 block">{enq.customerName} ({enq.contactNumber})</strong>
                    <span className="text-slate-500">{enq.material} • {enq.quantity} {enq.unit}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-construction-50 text-construction-700 text-[10px] font-bold rounded">
                      {enq.status}
                    </span>
                    {enq.whatsappUrlGenerated && (
                      <a
                        href={enq.whatsappUrlGenerated}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2 py-1 bg-emerald-600 text-white rounded text-[10px] font-bold"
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
    </div>
  );
}