import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, UserCheck, Lock, Mail, Phone, AlertCircle, Building2, CheckCircle, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

export function CustomerLoginPage() {
  const { login } = useAuth();
  const { settings, openWhatsApp } = useSettings();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password, 'customer');
      navigate('/customer/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const isPendingVerification = error && error.toLowerCase().includes('pending verification');

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div className="text-center space-y-1">
          <div className="w-12 h-12 bg-navy-100 text-navy-900 rounded-xl flex items-center justify-center mx-auto mb-2 font-bold">
            <Building2 className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-navy-950">Client Sign In</h2>
          <p className="text-xs text-slate-500">Access your verified contractor/client account</p>
        </div>

        {error && (
          <div className={`p-4 rounded-xl text-xs flex flex-col gap-2 border ${
            isPendingVerification
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}>
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="font-semibold leading-relaxed">{error}</span>
            </div>

            {isPendingVerification && (
              <button
                type="button"
                onClick={() => openWhatsApp(`Hello Admin, I registered with email ${email}. Please approve and verify my client account.`)}
                className="mt-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Contact Admin on WhatsApp for Quick Verification</span>
              </button>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Registered Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@example.com"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-navy-950 hover:bg-navy-900 text-white font-extrabold rounded-xl shadow-md transition text-xs uppercase tracking-wider"
          >
            {loading ? 'Signing in...' : 'Sign In as Client'}
          </button>
        </form>

        <div className="text-center text-xs text-slate-500 space-y-2 pt-2 border-t border-slate-100">
          <p>
            New client to {settings.businessName}?{' '}
            <Link to="/register" className="font-bold text-construction-600 hover:underline">
              Register account
            </Link>
          </p>
          <div className="pt-2 flex justify-center text-[11px] text-slate-400">
            <Link to="/admin/login" className="hover:text-slate-600 font-semibold">Administrator Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CustomerRegisterPage() {
  const { register } = useAuth();
  const { openWhatsApp } = useSettings();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [registeredSuccess, setRegisteredSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await register(formData.name, formData.email, formData.phone, formData.password);
      setRegisteredSuccess(true);
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (registeredSuccess) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl border border-slate-200 shadow-md text-center space-y-4">
          <div className="w-16 h-16 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto">
            <ShieldCheck className="w-9 h-9" />
          </div>

          <h2 className="text-2xl font-black text-navy-950">Registration Submitted!</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Thank you, <strong>{formData.name}</strong>. Your account has been submitted to the Administrator for verification.
          </p>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-left text-xs space-y-2 text-slate-600">
            <p className="font-bold text-navy-950 flex items-center gap-1.5">
              <span>Admin Verification Required:</span>
            </p>
            <p className="text-slate-500">
              To prevent unauthorized orders and protect wholesale rates, client accounts must be approved by the admin before signing in.
            </p>
          </div>

          <div className="pt-2 space-y-2">
            <button
              onClick={() => openWhatsApp(`Hello Admin, I have registered as a client (${formData.name}, Mobile: ${formData.phone}). Please verify my account.`)}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Request Fast Verification via WhatsApp</span>
            </button>

            <Link
              to="/login"
              className="block w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition"
            >
              Go to Client Login Page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-black text-navy-950">Client Registration</h2>
          <p className="text-xs text-slate-500">Register your contractor or site owner account</p>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Sunil Patidar"
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Email Address *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="client@example.com"
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Mobile Phone (WhatsApp) *</label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="9826012345"
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Choose Password (Min 6 chars) *</label>
            <input
              type="password"
              required
              minLength="6"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="••••••••"
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
            />
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-500">
            ℹ️ <strong>Note:</strong> Client accounts are verified and approved by the Administrator prior to initial sign-in.
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-construction-600 hover:bg-construction-500 text-white font-extrabold rounded-xl shadow-md transition text-xs uppercase tracking-wider"
          >
            {loading ? 'Submitting Registration...' : 'Submit Client Registration'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
          Already verified?{' '}
          <Link to="/login" className="font-bold text-navy-900 hover:underline">
            Sign In here
          </Link>
        </p>
      </div>
    </div>
  );
}

export function OwnerLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password, 'admin');
      navigate('/owner/dashboard');
    } catch (err) {
      setError(err.message || 'Administrator authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-slate-100">
      <div className="max-w-md w-full bg-navy-950 text-white p-8 rounded-2xl shadow-2xl border border-navy-800 space-y-6">
        <div className="text-center space-y-1">
          <div className="w-12 h-12 bg-construction-600 text-white rounded-xl flex items-center justify-center mx-auto mb-2">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black">Administrator Portal</h2>
          <p className="text-xs text-slate-400">Strictly authorized business admin and proprietor login</p>
        </div>

        {error && (
          <div className="p-3 bg-rose-950/80 border border-rose-800 text-rose-200 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@shreeconstruction.com"
              className="w-full p-2.5 bg-navy-900 border border-navy-800 rounded-lg text-white focus:ring-2 focus:ring-construction-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full p-2.5 bg-navy-900 border border-navy-800 rounded-lg text-white focus:ring-2 focus:ring-construction-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-construction-600 hover:bg-construction-500 text-white font-extrabold rounded-xl shadow-lg transition text-xs uppercase tracking-wider"
          >
            {loading ? 'Authenticating Admin...' : 'Sign In as Administrator'}
          </button>
        </form>

        <div className="text-center text-[11px] text-slate-500 pt-3 border-t border-navy-900">
          <span>Protected by Administrator Credentials & Role Authorization</span>
        </div>
      </div>
    </div>
  );
}