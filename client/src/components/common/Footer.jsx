import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Phone, Mail, MapPin, MessageSquare } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export default function Footer() {
  const { settings, openWhatsApp } = useSettings();

  return (
    <footer className="bg-navy-950 text-slate-400 pt-12 pb-8 border-t border-navy-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-construction-600 text-white flex items-center justify-center">
              <Building2 className="w-6 h-6" />
            </div>
            <span className="text-xl font-extrabold text-white tracking-tight">{settings.businessName}</span>
          </div>
          <p className="text-sm leading-relaxed mb-4 text-slate-400">
            {settings.tagline}. Direct dispatch to construction sites across Indore with weighbridge slips and certified quality.
          </p>
          <div className="text-xs text-slate-500 space-y-1">
            <p>GSTIN: <span className="text-slate-300 font-mono">{settings.gstin}</span></p>
            <p>Business Hours: <span className="text-slate-300">{settings.businessHours}</span></p>
          </div>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4 border-l-2 border-construction-500 pl-2">
            Construction Materials
          </h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/products?category=cement" className="hover:text-construction-400 transition">OPC & PPC Cement</Link></li>
            <li><Link to="/products?category=steel-and-tmt-bars" className="hover:text-construction-400 transition">Tata Tiscon & Jindal TMT</Link></li>
            <li><Link to="/products?category=sand" className="hover:text-construction-400 transition">Narmada River Sand & M-Sand</Link></li>
            <li><Link to="/products?category=bricks" className="hover:text-construction-400 transition">Red Clay Bricks & AAC Blocks</Link></li>
            <li><Link to="/products?category=aggregate-and-gitti" className="hover:text-construction-400 transition">10mm & 20mm Blue Metal Gitti</Link></li>
            <li><Link to="/products?category=pipes" className="hover:text-construction-400 transition">Supreme & Astral Pipes</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4 border-l-2 border-construction-500 pl-2">
            Indore Service Zones
          </h4>
          <p className="text-xs mb-3 text-slate-400">Regular fleet dispatch to site locations in:</p>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {(settings.serviceLocations || ['Vijay Nagar', 'Palasia', 'Rau', 'Pithampur', 'Silicon City', 'Dewas Naka']).map((loc, i) => (
              <span key={i} className="px-2 py-1 bg-navy-900 text-slate-300 rounded border border-navy-800">
                {loc}
              </span>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-navy-900">
            <button
              onClick={() => openWhatsApp('Hello, I want to verify delivery schedule for my Indore site.')}
              className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 font-semibold"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Contact Dispatch Manager</span>
            </button>
          </div>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4 border-l-2 border-construction-500 pl-2">
            Dispatch Hub & Support
          </h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-5 h-5 text-construction-500 shrink-0 mt-0.5" />
              <span>{settings.address}, {settings.city}, {settings.state} - {settings.pinCode}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-construction-500 shrink-0" />
              <a href={`tel:${settings.phone}`} className="hover:text-white transition">{settings.phone}</a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-construction-500 shrink-0" />
              <a href={`mailto:${settings.email}`} className="hover:text-white transition">{settings.email}</a>
            </li>
          </ul>

          <div className="mt-4 pt-3 border-t border-navy-900">
            <Link
              to="/enquiry"
              className="inline-block w-full text-center py-2 px-3 bg-construction-600 hover:bg-construction-500 text-white font-bold rounded-lg text-xs uppercase tracking-wider transition"
            >
              Request Bulk Quotation
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 border-t border-navy-900 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
        <p className="text-slate-500">
          © {new Date().getFullYear()} {settings.businessName}. All rights reserved. Registered in Indore, Madhya Pradesh.
        </p>

        <div className="flex flex-wrap items-center gap-4 text-slate-400">
          <Link to="/privacy-policy" className="hover:text-white transition">Privacy Policy</Link>
          <span>•</span>
          <Link to="/terms-and-conditions" className="hover:text-white transition">Terms of Sale</Link>
          <span>•</span>
          <Link to="/shipping-policy" className="hover:text-white transition">Shipping & Delivery</Link>
          <span>•</span>
          <Link to="/refund-policy" className="hover:text-white transition">Cancellation & Refund</Link>
          <span>•</span>
          <Link to="/admin/login" className="text-slate-600 hover:text-slate-400 transition">Staff Portal</Link>
          <span>•</span>
          <Link to="/owner/login" className="text-slate-600 hover:text-slate-400 transition">Owner Login</Link>
        </div>
      </div>
    </footer>
  );
}