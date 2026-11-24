import React, { useState, useEffect } from 'react';
import { MessageSquare, Phone, CheckCircle, Clock, Search, MapPin } from 'lucide-react';
import api from '../../services/api';

export default function EnquiryManagementPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchEnquiries();
  }, [statusFilter]);

  const fetchEnquiries = async () => {
    setLoading(true);
    try {
      const q = statusFilter !== 'All' ? `?status=${statusFilter}` : '';
      const res = await api.get(`/enquiries${q}`);
      if (res.success) setEnquiries(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await api.patch(`/enquiries/${id}/status`, { status: newStatus });
      fetchEnquiries();
    } catch (err) {
      alert(err.message || 'Failed to update status');
    }
  };

  const filteredEnquiries = enquiries.filter(e =>
    e.customerName.toLowerCase().includes(search.toLowerCase()) ||
    e.contactNumber.includes(search) ||
    e.material.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-navy-950">Customer Enquiries & Quotations</h1>
          <p className="text-xs text-slate-500 mt-0.5">Track quote submissions, follow up on WhatsApp, and update stages</p>
        </div>

        <div className="flex items-center gap-2">
          {['All', 'New', 'Contacted', 'Quoted', 'Converted', 'Closed'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                statusFilter === s ? 'bg-navy-950 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-3">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by customer name, phone, or material..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs focus:outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[11px]">
              <tr>
                <th className="p-4">Customer & Contact</th>
                <th className="p-4">Requirement</th>
                <th className="p-4">Delivery Site</th>
                <th className="p-4">Date</th>
                <th className="p-4">Status Stage</th>
                <th className="p-4 text-right">Handoff</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-slate-400">Loading enquiries...</td>
                </tr>
              ) : filteredEnquiries.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-slate-500">No enquiries match filter.</td>
                </tr>
              ) : (
                filteredEnquiries.map((enq) => (
                  <tr key={enq._id} className="hover:bg-slate-50/70 transition">
                    <td className="p-4">
                      <strong className="block text-navy-950 font-bold">{enq.customerName}</strong>
                      <span className="text-slate-500">{enq.contactNumber}</span>
                    </td>
                    <td className="p-4">
                      <strong className="text-slate-800 block">{enq.material}</strong>
                      <span className="text-slate-500">{enq.quantity} {enq.unit} {enq.brand && `• ${enq.brand}`}</span>
                    </td>
                    <td className="p-4 text-slate-600 max-w-[180px] truncate" title={enq.deliveryLocation}>
                      {enq.deliveryLocation}
                    </td>
                    <td className="p-4 text-slate-500">
                      {new Date(enq.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="p-4">
                      <select
                        value={enq.status}
                        onChange={(e) => handleUpdateStatus(enq._id, e.target.value)}
                        className="p-1 bg-slate-50 border border-slate-200 rounded font-bold text-xs"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Quoted">Quoted</option>
                        <option value="Approved">Approved</option>
                        <option value="Converted">Converted</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </td>
                    <td className="p-4 text-right">
                      {enq.whatsappUrlGenerated ? (
                        <a
                          href={enq.whatsappUrlGenerated}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-bold inline-flex items-center gap-1 shadow-sm transition"
                        >
                          <MessageSquare className="w-3 h-3" />
                          <span>WhatsApp</span>
                        </a>
                      ) : (
                        <span className="text-slate-400">None</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}