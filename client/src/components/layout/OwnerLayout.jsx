import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  Building2, 
  LayoutDashboard, 
  Package, 
  Layers, 
  MessageSquare, 
  ShoppingCart, 
  Users, 
  Settings, 
  Activity, 
  LogOut, 
  ArrowLeft
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

export default function OwnerLayout() {
  const { user, logout } = useAuth();
  const { settings } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard', path: '/owner/dashboard', icon: LayoutDashboard },
    { name: 'Customer Orders & Leads', path: '/owner/orders', icon: ShoppingCart },
    { name: 'Material Enquiries', path: '/owner/enquiries', icon: MessageSquare },
    { name: 'Products & Pricing', path: '/owner/products', icon: Package },
    { name: 'Categories', path: '/owner/categories', icon: Layers },
    { name: 'Business Settings', path: '/owner/settings', icon: Settings },
    { name: 'Activity Logs', path: '/owner/logs', icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-navy-950 text-slate-300 flex flex-col shrink-0">
        <div className="p-5 border-b border-navy-900 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-md overflow-hidden group-hover:shadow-lg transition">
      <img
        src="/shivam-construction-material-logo.svg"
        alt="Shivam Construction and Material"
        className="w-full h-full object-contain"
      />
    </div>
            <div>
              <h2 className="font-extrabold text-sm text-white leading-tight">Admin Portal</h2>
              <span className="text-[11px] text-slate-400 truncate block max-w-[140px]">{settings.businessName}</span>
            </div>
          </div>
        </div>

        {/* User Badge */}
        <div className="p-4 mx-3 my-3 bg-navy-900 rounded-xl border border-navy-800">
          <p className="text-xs text-slate-400 font-medium">Logged in as Administrator</p>
          <p className="text-sm font-bold text-white truncate">{user?.name}</p>
          <span className="inline-block mt-1 px-2 py-0.5 bg-construction-500/20 text-construction-400 text-[10px] font-bold uppercase rounded">
            Full Business Control
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                  active
                    ? 'bg-construction-600 text-white shadow-sm'
                    : 'text-slate-400 hover:bg-navy-900 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-navy-900 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-2 text-xs text-slate-400 hover:text-white transition py-1.5 px-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>View Public Storefront</span>
          </Link>
          <button
            onClick={() => {
              logout();
              navigate('/admin/login');
            }}
            className="w-full flex items-center gap-2 text-xs text-rose-400 hover:text-rose-300 py-1.5 px-2 transition font-semibold"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}