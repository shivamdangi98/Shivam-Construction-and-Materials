import mongoose from 'mongoose';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '../config/constants.js';

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  name: { type: String, required: true },
  priceSnapshot: { type: Number, required: true },
  unit: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  total: { type: Number, required: true }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  customerDetails: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String },
    companyName: { type: String, default: '' },
    gstNumber: { type: String, default: '' },
    address: { type: String, required: true },
    city: { type: String, default: 'Indore' },
    pinCode: { type: String, required: true }
  },
  products: [orderItemSchema],
  subtotal: {
    type: Number,
    required: true
  },
  deliveryCharges: {
    type: Number,
    default: 0
  },
  totalAmount: {
    type: Number,
    required: true
  },
  paymentStatus: {
    type: String,
    enum: PAYMENT_STATUSES,
    default: 'Cash on Delivery'
  },
  orderStatus: {
    type: String,
    enum: ORDER_STATUSES,
    default: 'Pending'
  },
  deliveryAddress: {
    type: String,
    required: true
  },
  preferredDeliveryDate: {
    type: Date
  },
  notes: {
    type: String,
    default: ''
  },
  adminNotes: {
    type: String,
    default: ''
  },
  contactedAt: {
    type: Date
  },
  deliverySmsSent: {
    type: Boolean,
    default: false
  },
  deliverySmsSentAt: {
    type: Date
  },
  deliverySmsMessage: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

orderSchema.index({ 'customerDetails.phone': 1 });
orderSchema.index({ orderStatus: 1, createdAt: -1 });

export const Order = mongoose.model('Order', orderSchema);