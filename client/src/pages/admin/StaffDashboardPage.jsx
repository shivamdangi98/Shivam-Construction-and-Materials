import React from 'react';
import { Link } from 'react-router-dom';
import { Package, ShoppingCart, MessageSquare, Shield, CheckCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

export default function StaffDashboardPage() {
  const { user, hasPermission } = useAuth();
  const { settings } = useSettings();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-construction-600 uppercase tracking-widest">Staff Portal</span>
          <h1 className="text-2xl font-black text-navy-950 mt-0.5">Welcome, {user?.name}</h1>
          <p className="text-xs text-slate-500">Assigned dispatch and administrative modules for {settings.businessName}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {hasPermission('products:manage') && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 bg-navy-100 text-navy-900 rounded-xl flex items-center justify-center mb-4">
                <Package className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-base text-navy-950 mb-1">Product Catalog</h3>
              <p className="text-xs text-slate-500">Update stock numbers, live pricing per unit, and active status.</p>
            </div>
            <Link to="/owner/products" className="mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-construction-600 flex items-center justify-between">
              <span>Access Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {hasPermission('enquiries:manage') && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 bg-construction-100 text-construction-600 rounded-xl flex items-center justify-center mb-4">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-base text-navy-950 mb-1">Quotation Requests</h3>
              <p className="text-xs text-slate-500">Review customer requirements and follow up on WhatsApp Click-to-Chat.</p>
            </div>
            <Link to="/owner/enquiries" className="mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-construction-600 flex items-center justify-between">
              <span>View Enquiries</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {hasPermission('orders:manage') && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center mb-4">
                <ShoppingCart className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-base text-navy-950 mb-1">Orders & Dispatch</h3>
              <p className="text-xs text-slate-500">Track delivery trucks, update consignment status to Dispatched/Delivered.</p>
            </div>
            <Link to="/owner/orders" className="mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-construction-600 flex items-center justify-between">
              <span>Manage Dispatch</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}