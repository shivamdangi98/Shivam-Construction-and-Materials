import mongoose from 'mongoose';
import { ENQUIRY_STATUSES } from '../config/constants.js';

const materialEnquirySchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true
  },
  contactNumber: {
    type: String,
    required: [true, 'Contact number is required'],
    trim: true
  },
  email: {
    type: String,
    lowercase: true,
    trim: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  },
  material: {
    type: String,
    required: [true, 'Material description/name is required'],
    trim: true
  },
  brand: {
    type: String,
    trim: true,
    default: ''
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1']
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    trim: true
  },
  requiredDate: {
    type: Date
  },
  deliveryLocation: {
    type: String,
    required: [true, 'Delivery location is required'],
    trim: true
  },
  notes: {
    type: String,
    trim: true,
    default: ''
  },
  status: {
    type: String,
    enum: ENQUIRY_STATUSES,
    default: 'New'
  },
  whatsappUrlGenerated: {
    type: String,
    default: ''
  },
  ipAddress: {
    type: String
  }
}, {
  timestamps: true
});

materialEnquirySchema.index({ status: 1, createdAt: -1 });
materialEnquirySchema.index({ contactNumber: 1 });

export const MaterialEnquiry = mongoose.model('MaterialEnquiry', materialEnquirySchema);