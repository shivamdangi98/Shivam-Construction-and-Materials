import React from 'react';
import { Phone, Mail, MapPin, Clock, MessageSquare } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export default function ContactPage() {
  const { settings, openWhatsApp } = useSettings();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="text-center space-y-2">
        <span className="text-xs font-extrabold uppercase tracking-widest text-construction-600">Get in Touch</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-950">Contact Our Indore Dispatch Office</h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto">
          Reach out for project quotations, bulk contractor rates, or site delivery scheduling across Indore.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <h3 className="font-extrabold text-base text-navy-950 border-b border-slate-100 pb-3">
            Office & Yard Address
          </h3>

          <div className="space-y-4 text-xs">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-construction-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-slate-800 text-sm">Central Dispatch Yard</strong>
                <p className="text-slate-500 mt-0.5">{settings.address}, {settings.city}, {settings.state} - {settings.pinCode}</p>
                <p className="text-slate-400 mt-1">Landmark: Near Ring Road Nemawar Junction</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-construction-600 shrink-0" />
              <div>
                <strong className="block text-slate-800">Hotline Phone</strong>
                <a href={`tel:${settings.phone}`} className="text-slate-600 hover:text-navy-950 font-semibold">{settings.phone}</a>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <MessageSquare className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <strong className="block text-slate-800">WhatsApp Desk</strong>
                <button onClick={() => openWhatsApp()} className="text-emerald-700 hover:underline font-semibold">
                  +91 {settings.whatsappNumber} (Instant Chat)
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-construction-600 shrink-0" />
              <div>
                <strong className="block text-slate-800">Sales Inquiries</strong>
                <a href={`mailto:${settings.email}`} className="text-slate-600 hover:text-navy-950">{settings.email}</a>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-construction-600 shrink-0" />
              <div>
                <strong className="block text-slate-800">Working Hours</strong>
                <span className="text-slate-500">{settings.businessHours}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-navy-950 text-white p-6 sm:p-8 rounded-2xl shadow-xl space-y-4">
          <h3 className="font-extrabold text-base text-white">Need Fast Site Dispatch Today?</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            For urgent cement or steel requirements on active RCC casting days, message our fleet coordinator directly on WhatsApp with your location pin.
          </p>

          <button
            onClick={() => openWhatsApp('URGENT: I need immediate site delivery in Indore today. Please send available fleet status.')}
            className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat on WhatsApp Now</span>
          </button>
        </div>
      </div>
    </div>
  );
}