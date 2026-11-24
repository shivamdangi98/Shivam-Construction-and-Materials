import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Building2, 
  Search, 
  ShoppingCart, 
  User, 
  PhoneCall, 
  Menu, 
  X, 
  MessageSquare,
  ShieldCheck,
  ChevronDown,
  LogOut,
  Truck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';

export default function Navbar() {
  const { user, isAuthenticated, logout, isOwner, isAdmin } = useAuth();
  const { cartCount } = useCart();
  const { settings, openWhatsApp } = useSettings();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const getDashboardLink = () => {
    if (isOwner()) return '/owner/dashboard';
    if (isAdmin()) return '/admin/dashboard';
    return '/customer/dashboard';
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm border-b border-slate-200">
      {/* Top Notification Bar */}
      <div className="bg-navy-950 text-slate-300 text-xs py-2 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-1">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Direct Site Delivery Across Indore within 24 Hours | GST Invoices Provided</span>
          </div>
          <div className="flex items-center gap-4 text-slate-300">
            <button 
              onClick={() => openWhatsApp('Hello, I need pricing and delivery confirmation for my Indore construction site.')} 
              className="hover:text-white flex items-center gap-1 transition"
            >
              <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
              <span>WhatsApp: {settings.whatsappNumber}</span>
            </button>
            <a href={`tel:${settings.phone}`} className="hover:text-white flex items-center gap-1 transition">
              <PhoneCall className="w-3.5 h-3.5 text-construction-500" />
              <span>{settings.phone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        {/* Brand Logo & Name */}
        <Link to="/" className="flex items-center gap-3 shrink-0 group">
          <div className="w-10 h-10 rounded-lg bg-navy-900 flex items-center justify-center text-construction-500 shadow-md group-hover:bg-construction-600 group-hover:text-white transition">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <div className="font-extrabold text-lg sm:text-xl text-navy-900 tracking-tight leading-tight">
              {settings.businessName}
            </div>
            <div className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
              <Truck className="w-3 h-3 text-construction-500" />
              <span>Indore Hub • Cement, TMT, Sand & Bricks</span>
            </div>
          </div>
        </Link>

        {/* Global Search Bar (Desktop) */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-lg mx-4">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search cement, Tata Tiscon steel, Narmada sand, bricks, aggregate..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-24 py-2 text-sm bg-slate-100 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-construction-500 focus:bg-white transition"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <button
              type="submit"
              className="absolute right-1.5 top-1 px-3 py-1.5 bg-navy-900 text-white text-xs font-semibold rounded hover:bg-construction-600 transition"
            >
              Search
            </button>
          </div>
        </form>

        {/* Desktop Navigation Actions */}
        <div className="hidden lg:flex items-center gap-4">
          <Link to="/products" className="text-sm font-semibold text-slate-700 hover:text-construction-600 transition">
            All Materials
          </Link>
          <Link to="/categories" className="text-sm font-semibold text-slate-700 hover:text-construction-600 transition">
            Categories
          </Link>

          {/* Request Quote Button */}
          <Link
            to="/enquiry"
            className="px-3.5 py-2 text-xs font-bold uppercase tracking-wider bg-construction-500 hover:bg-construction-600 text-white rounded-lg shadow-sm transition flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Request Quote</span>
          </Link>

          {/* Shopping Cart */}
          <Link to="/cart" className="relative p-2 text-slate-700 hover:text-navy-900 transition" title="Shopping Cart">
            <ShoppingCart className="w-6 h-6" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-construction-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-bounce">
                {cartCount}
              </span>
            )}
          </Link>

          {/* User Account Dropdown */}
          <div className="relative">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 py-1 px-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition text-sm font-medium text-slate-800"
                >
                  <div className="w-7 h-7 rounded-full bg-navy-900 text-white flex items-center justify-center text-xs font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs text-slate-400 font-medium">Logged in as</p>
                      <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
                      <span className="inline-block mt-0.5 px-2 py-0.5 text-[10px] uppercase font-bold rounded bg-slate-100 text-slate-600">
                        {user.role}
                      </span>
                    </div>

                    <Link
                      to={getDashboardLink()}
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-navy-900"
                    >
                      <ShieldCheck className="w-4 h-4 text-construction-500" />
                      <span>{isOwner() ? 'Owner Dashboard' : isAdmin() ? 'Staff Portal' : 'My Account'}</span>
                    </Link>

                    {user.role === 'customer' && (
                      <Link
                        to="/customer/orders"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <ShoppingCart className="w-4 h-4 text-slate-400" />
                        <span>My Orders</span>
                      </Link>
                    )}

                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        logout();
                        navigate('/');
                      }}
                      className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-navy-900 border border-slate-300 rounded-lg hover:border-navy-900 transition"
              >
                <User className="w-4 h-4 text-slate-600" />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link to="/cart" className="relative p-2 text-slate-700" title="Shopping Cart">
            <ShoppingCart className="w-6 h-6" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-construction-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-700 hover:text-navy-900 focus:outline-none"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-3">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              placeholder="Search materials..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-20 py-2 text-sm bg-slate-100 border border-slate-200 rounded-lg"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <button
              type="submit"
              className="absolute right-1 top-1 px-3 py-1 bg-navy-900 text-white text-xs font-bold rounded"
            >
              Search
            </button>
          </form>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-sm font-semibold">
            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800"
            >
              All Materials
            </Link>
            <Link
              to="/categories"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800"
            >
              Categories
            </Link>
            <Link
              to="/enquiry"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2.5 rounded-lg bg-construction-50 text-construction-700 font-bold"
            >
              Request Quote
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800"
            >
              Contact Us
            </Link>
          </div>

          <div className="pt-2 border-t border-slate-100">
            {isAuthenticated ? (
              <div className="space-y-2">
                <Link
                  to={getDashboardLink()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full text-center py-2 bg-navy-900 text-white font-semibold rounded-lg text-sm"
                >
                  Dashboard ({user.name})
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                    navigate('/');
                  }}
                  className="block w-full text-center py-2 text-rose-600 font-semibold text-sm"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2 border border-slate-300 rounded-lg text-sm font-semibold text-slate-800"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2 bg-navy-900 text-white rounded-lg text-sm font-semibold"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}