import React from 'react';
import { MessageSquare } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export default function WhatsAppButton() {
  const { openWhatsApp } = useSettings();

  return (
    <button
      onClick={() => openWhatsApp('Hello Shree Ram Construction Materials, I would like to enquire about material prices and Indore site delivery.')}
      className="fixed bottom-6 right-6 z-40 bg-emerald-600 hover:bg-emerald-500 text-white p-3.5 rounded-full shadow-2xl flex items-center gap-2 group transition-all duration-300 transform hover:scale-105"
      aria-label="Chat on WhatsApp"
      title="Instant WhatsApp Enquiry"
    >
      <MessageSquare className="w-6 h-6 animate-pulse" />
      <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 font-bold text-xs uppercase tracking-wider pr-1">
        WhatsApp Enquiry
      </span>
    </button>
  );
}