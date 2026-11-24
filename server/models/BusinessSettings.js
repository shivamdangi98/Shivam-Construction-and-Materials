import mongoose from 'mongoose';

const businessSettingsSchema = new mongoose.Schema({
  businessName: {
    type: String,
    default: 'Shree Ram Construction Materials'
  },
  tagline: {
    type: String,
    default: 'Premium Quality Cement, TMT Steel, Sand & Building Supplies in Indore'
  },
  logo: {
    type: String,
    default: ''
  },
  phone: {
    type: String,
    default: '+91 98260 12345'
  },
  whatsappNumber: {
    type: String,
    default: '919826012345'
  },
  email: {
    type: String,
    default: 'sales@shreeconstructionindore.com'
  },
  address: {
    type: String,
    default: 'Plot 104, Transport Nagar, Ring Road'
  },
  city: {
    type: String,
    default: 'Indore'
  },
  state: {
    type: String,
    default: 'Madhya Pradesh'
  },
  pinCode: {
    type: String,
    default: '452014'
  },
  gstin: {
    type: String,
    default: '23AABCS1429B1Z8'
  },
  serviceLocations: [{
    type: String,
    default: ['Vijay Nagar', 'Palasia', 'Bhawarkua', 'Silicon City', 'Rau', 'Pithampur', 'Dewas Naka', 'Super Corridor']
  }],
  businessHours: {
    type: String,
    default: 'Mon - Sat: 8:00 AM - 8:00 PM (Sunday: 9:00 AM - 2:00 PM)'
  },
  minOrderAmount: {
    type: Number,
    default: 2000
  },
  deliveryNotes: {
    type: String,
    default: 'Free delivery within 10 km on bulk orders. Unloading charges as per site arrangement.'
  }
}, {
  timestamps: true
});

export const BusinessSettings = mongoose.model('BusinessSettings', businessSettingsSchema);