export const ROLES = {
  OWNER: 'owner',
  ADMIN: 'admin',
  CUSTOMER: 'customer'
};

export const PERMISSIONS = {
  PRODUCTS_MANAGE: 'products:manage',
  INVENTORY_MANAGE: 'inventory:manage',
  ENQUIRIES_MANAGE: 'enquiries:manage',
  ORDERS_MANAGE: 'orders:manage',
  REPORTS_READ: 'reports:read',
  SUPPORT_MANAGE: 'support:manage'
};

export const ALL_PERMISSIONS = Object.values(PERMISSIONS);

export const ENQUIRY_STATUSES = [
  'New',
  'Contacted',
  'Quoted',
  'Approved',
  'Rejected',
  'Converted',
  'Closed'
];

export const ORDER_STATUSES = [
  'Pending',
  'Customer Contacted',
  'Confirmed',
  'Processing',
  'Ready for Dispatch',
  'Dispatched',
  'Delivered',
  'Cancelled'
];

export const PAYMENT_STATUSES = [
  'Pending',
  'Cash on Delivery',
  'Paid',
  'Partially Paid',
  'Failed',
  'Refunded'
];

export const PRODUCT_UNITS = [
  'Bag',
  'Kg',
  'Tonne',
  'Quintal',
  'CFT',
  'Cubic Meter',
  'Pieces',
  'Bundle',
  'Tractor Load',
  'Dumper Load',
  'Square Feet',
  'Meter'
];