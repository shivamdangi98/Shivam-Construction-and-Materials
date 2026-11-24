import React from 'react';
import { Building2, ShieldCheck, Truck, Scale, MapPin } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export default function AboutPage() {
  const { settings } = useSettings();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="text-center space-y-3">
        <span className="text-xs font-extrabold uppercase tracking-widest text-construction-600">Our Heritage & Mission</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-950">About {settings.businessName}</h1>
        <p className="text-sm text-slate-500 max-w-2xl mx-auto leading-relaxed">
          Trusted wholesale and retail construction supplies partner based in Indore, Madhya Pradesh. Supplying certified cement, primary TMT steel, river sand, and masonry blocks to residential builders and infrastructure projects.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
          <div className="w-12 h-12 bg-construction-100 text-construction-600 rounded-xl flex items-center justify-center mx-auto mb-3">
            <Building2 className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-navy-950 mb-1">Established Indore Hub</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Central depot situated in Transport Nagar, Indore, with rapid direct access to the Ring Road, Bypass, and Super Corridor.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
          <div className="w-12 h-12 bg-navy-100 text-navy-900 rounded-xl flex items-center justify-center mx-auto mb-3">
            <Scale className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-navy-950 mb-1">Weighbridge Precision</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Every dispatch of steel, sand, and aggregate is weighed on computerized scales to guarantee accurate delivery quantities.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center mx-auto mb-3">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-navy-950 mb-1">Direct Mill Partnerships</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Authorized channel distribution for UltraTech, Tata Tiscon, Ambuja, and Astral, backed by manufacturer test reports.
          </p>
        </div>
      </div>
    </div>
  );
}