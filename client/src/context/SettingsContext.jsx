import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    businessName: 'Shree Ram Construction Materials',
    tagline: 'Premium Wholesale & Retail Building Supplies in Indore',
    phone: '+91 98260 12345',
    whatsappNumber: '919826012345',
    email: 'sales@shreeconstructionindore.com',
    address: 'Plot 104, Transport Nagar, Ring Road',
    city: 'Indore',
    state: 'Madhya Pradesh',
    pinCode: '452014',
    gstin: '23AABCS1429B1Z8',
    serviceLocations: ['Vijay Nagar', 'Palasia', 'Bhawarkua', 'Silicon City', 'Rau', 'Pithampur', 'Dewas Naka', 'Super Corridor'],
    businessHours: 'Mon - Sat: 8:00 AM - 8:00 PM',
    deliveryNotes: 'Direct site delivery in Indore within 24 hours.'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      if (res.success && res.data) {
        setSettings(res.data);
      }
    } catch (e) {
      console.warn('Could not load live settings, using defaults', e);
    } finally {
      setLoading(false);
    }
  };

  const openWhatsApp = (customText = '') => {
    const cleanNumber = (settings.whatsappNumber || '919826012345').replace(/[^0-9]/g, '');
    const defaultText = `Hello ${settings.businessName}, I would like to enquire about construction materials delivery in Indore.`;
    const text = encodeURIComponent(customText || defaultText);
    window.open(`https://wa.me/${cleanNumber}?text=${text}`, '_blank');
  };

  return (
    <SettingsContext.Provider value={{ settings, loading, openWhatsApp, refreshSettings: fetchSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within a SettingsProvider');
  return context;
};