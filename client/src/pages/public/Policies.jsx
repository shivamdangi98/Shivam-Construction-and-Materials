import React from 'react';

export function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-navy-950">Privacy Policy</h1>
      <p className="text-xs text-slate-500">Effective Date: November 2026 | Shree Ram Construction Materials, Indore</p>
      <div className="space-y-4 text-xs text-slate-600 leading-relaxed bg-white p-6 rounded-2xl border border-slate-200">
        <h3 className="font-bold text-sm text-navy-950">1. Information We Collect</h3>
        <p>We collect customer contact names, mobile phone numbers, email addresses, and construction site delivery locations strictly to process material enquiries, verify delivery routes, and generate GST invoices.</p>
        <h3 className="font-bold text-sm text-navy-950">2. Customer Privacy Protection</h3>
        <p>We do NOT share, rent, or trade your personal information or site address with third-party advertising companies. Customer telephone numbers are only provided to our verified transit drivers for site navigation.</p>
        <h3 className="font-bold text-sm text-navy-950">3. WhatsApp Communications</h3>
        <p>When you click our WhatsApp quotation buttons, communication takes place via the WhatsApp platform. We store your enquiry data securely in our database prior to opening WhatsApp.</p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-navy-950">Terms and Conditions of Sale</h1>
      <div className="space-y-4 text-xs text-slate-600 leading-relaxed bg-white p-6 rounded-2xl border border-slate-200">
        <h3 className="font-bold text-sm text-navy-950">1. Pricing & Units</h3>
        <p>All prices listed on the website are displayed per designated unit (e.g. Bag, Tonne, CFT, Piece) in Indian Rupees (INR). Prices are inclusive or exclusive of GST as explicitly declared on final quotations.</p>
        <h3 className="font-bold text-sm text-navy-950">2. Delivery Site Accessibility</h3>
        <p>The purchaser is responsible for ensuring reasonable approach road conditions for transit trucks (dumpers, tractors, 10-wheelers) to enter the unloading destination in Indore.</p>
        <h3 className="font-bold text-sm text-navy-950">3. Unloading & Verification</h3>
        <p>Material must be inspected and verified by the customer or site supervisor immediately upon arrival against the accompanied computerized weighbridge receipt or delivery challan.</p>
      </div>
    </div>
  );
}

export function ShippingPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-navy-950">Shipping and Delivery Policy</h1>
      <div className="space-y-4 text-xs text-slate-600 leading-relaxed bg-white p-6 rounded-2xl border border-slate-200">
        <h3 className="font-bold text-sm text-navy-950">1. Delivery Coverage</h3>
        <p>We provide regular commercial delivery across Indore, Vijay Nagar, Palasia, Rau, Silicon City, Pithampur Industrial Area, Dewas Naka, and adjoining regions of Madhya Pradesh.</p>
        <h3 className="font-bold text-sm text-navy-950">2. Delivery Timelines</h3>
        <p>Standard orders placed before 2:00 PM are scheduled for same-day evening or next-morning dispatch (within 24 hours). Urgent slab casting consignments receive express queue priority.</p>
        <h3 className="font-bold text-sm text-navy-950">3. Delivery Freight</h3>
        <p>Orders valued at ₹10,000 and above qualify for free freight delivery within a 10 km radius of our Transport Nagar hub. Standard nominal freight charges apply on smaller consignments.</p>
      </div>
    </div>
  );
}

export function RefundPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-navy-950">Cancellation and Refund Policy</h1>
      <div className="space-y-4 text-xs text-slate-600 leading-relaxed bg-white p-6 rounded-2xl border border-slate-200">
        <h3 className="font-bold text-sm text-navy-950">1. Cancellation Window</h3>
        <p>Orders can be cancelled free of charge prior to transit truck loading at our yard. Once vehicles are loaded and weighbridge slips are generated, transit freight deductions apply.</p>
        <h3 className="font-bold text-sm text-navy-950">2. Damaged or Defective Consignments</h3>
        <p>In the rare event of damaged cement bags (rain exposure) or dimension discrepancy, note the issue on the delivery challan with photographic evidence, and replacement will be dispatched within 12 hours.</p>
      </div>
    </div>
  );
}