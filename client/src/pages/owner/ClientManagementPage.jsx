import React, { useState, useEffect } from 'react';
import { Users, CheckCircle, XCircle, Search, MessageSquare, Trash2, ShieldCheck, AlertCircle } from 'lucide-react';
import api from '../../services/api';

export default function ClientManagementPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionSuccess, setActionSuccess] = useState(null);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const res = await api.get('/clients');
      if (res.success) setClients(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVerification = async (id, currentStatus, name) => {
    try {
      const res = await api.patch(`/clients/${id}/verify`);
      if (res.success) {
        setActionSuccess(`Client ${name} has been ${!currentStatus ? 'Approved & Verified' : 'Access Revoked'}`);
        setTimeout(() => setActionSuccess(null), 3000);
        fetchClients();
      }
    } catch (err) {
      alert(err.message || 'Error updating client status');
    }
  };

  const handleDeleteClient = async (id, name) => {
    if (!window.confirm(`Permanently remove client account for ${name}?`)) return;
    try {
      const res = await api.delete(`/clients/${id}`);
      if (res.success) {
        setActionSuccess(`Client ${name} removed`);
        setTimeout(() => setActionSuccess(null), 3000);
        fetchClients();
      }
    } catch (err) {
      alert(err.message || 'Error removing client');
    }
  };

  const totalClients = clients.length;
  const verifiedClients = clients.filter(c => c.isVerified).length;
  const pendingClients = clients.filter(c => !c.isVerified).length;

  const filteredClients = clients.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search);

    if (statusFilter === 'Pending') return matchesSearch && !c.isVerified;
    if (statusFilter === 'Verified') return matchesSearch && c.isVerified;
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-construction-600">Client Access Control</span>
          <h1 className="text-2xl font-black text-navy-950 mt-0.5">Client Verification & Accounts</h1>
          <p className="text-xs text-slate-500">Only clients approved by the Admin have access to log in and order</p>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400">Total Registered Clients</span>
            <strong className="block text-2xl font-black text-navy-950 mt-1">{totalClients}</strong>
          </div>
          <div className="w-10 h-10 bg-navy-100 text-navy-900 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-amber-600">Pending Verification</span>
            <strong className="block text-2xl font-black text-amber-600 mt-1">{pendingClients}</strong>
          </div>
          <div className="w-10 h-10 bg-amber-100 text-amber-800 rounded-xl flex items-center justify-center">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-emerald-600">Verified & Approved</span>
            <strong className="block text-2xl font-black text-emerald-700 mt-1">{verifiedClients}</strong>
          </div>
          <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Table & Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 w-full sm:w-auto flex-1">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by client name, email, or phone number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            {['All', 'Pending', 'Verified'].map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  statusFilter === filter ? 'bg-navy-950 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[11px]">
              <tr>
                <th className="p-4">Client Name & Account</th>
                <th className="p-4">Contact Phone</th>
                <th className="p-4">Registered Date</th>
                <th className="p-4">Platform Access Status</th>
                <th className="p-4 text-right">Admin Verification Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-400">Loading client accounts...</td>
                </tr>
              ) : filteredClients.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-500">No client accounts match filter.</td>
                </tr>
              ) : (
                filteredClients.map((client) => (
                  <tr key={client._id} className="hover:bg-slate-50/70 transition">
                    <td className="p-4">
                      <strong className="block text-navy-950 font-bold text-sm">{client.name}</strong>
                      <span className="text-slate-500">{client.email}</span>
                    </td>
                    <td className="p-4 font-semibold text-slate-700">
                      {client.phone}
                    </td>
                    <td className="p-4 text-slate-400">
                      {new Date(client.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="p-4">
                      {client.isVerified ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 flex items-center gap-1 w-fit">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Approved & Verified</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-900 flex items-center gap-1 w-fit">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>Pending Approval</span>
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => handleToggleVerification(client._id, client.isVerified, client.name)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-sm ${
                          client.isVerified
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
                            : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        }`}
                      >
                        {client.isVerified ? 'Revoke Access' : 'Approve Client Access'}
                      </button>

                      <a
                        href={`https://wa.me/91${client.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${client.name}, this is Shree Ram Construction Materials regarding your platform account verification.`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 inline-flex bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition"
                        title="Chat with client on WhatsApp"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </a>

                      <button
                        onClick={() => handleDeleteClient(client._id, client.name)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition"
                        title="Remove Client Account"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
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