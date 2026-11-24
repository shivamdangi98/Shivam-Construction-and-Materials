import React, { useState, useEffect } from 'react';
import { Users, Plus, ShieldCheck, UserCheck, X, Check, AlertCircle } from 'lucide-react';
import api from '../../services/api';

const AVAILABLE_PERMISSIONS = [
  { id: 'products:manage', label: 'Products & Pricing', desc: 'Add, edit, and deactivate materials' },
  { id: 'inventory:manage', label: 'Inventory Control', desc: 'Update stock levels & units' },
  { id: 'enquiries:manage', label: 'Enquiries & Quotes', desc: 'View and update quotation requests' },
  { id: 'orders:manage', label: 'Order Dispatch', desc: 'Update order transit and delivery statuses' },
  { id: 'reports:read', label: 'Business Reports', desc: 'View revenue and sales analytics' },
  { id: 'support:manage', label: 'Customer Support', desc: 'Manage customer communications' },
];

export default function StaffManagementPage() {
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [newStaff, setNewStaff] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    permissions: ['enquiries:manage', 'orders:manage']
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const res = await api.get('/staff');
      if (res.success) setStaffList(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/staff', newStaff);
      setModalOpen(false);
      fetchStaff();
    } catch (err) {
      setError(err.message || 'Failed to create staff account');
    }
  };

  const handleToggleStatus = async (id, name, isOwner) => {
    if (isOwner) {
      alert('The Owner account cannot be deactivated.');
      return;
    }
    if (!window.confirm(`Toggle active status for ${name}?`)) return;
    try {
      await api.patch(`/staff/${id}/status`);
      fetchStaff();
    } catch (err) {
      alert(err.message || 'Error updating staff status');
    }
  };

  const handleTogglePermission = async (staffId, currentPermissions, permId) => {
    let updated;
    if (currentPermissions.includes(permId)) {
      updated = currentPermissions.filter(p => p !== permId);
    } else {
      updated = [...currentPermissions, permId];
    }
    try {
      await api.patch(`/staff/${staffId}/permissions`, { permissions: updated });
      fetchStaff();
    } catch (err) {
      alert(err.message || 'Failed to update permissions');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-navy-950">Staff & Dispatch Access Control</h1>
          <p className="text-xs text-slate-500 mt-0.5">Assign granular permissions to employees and dispatchers</p>
        </div>

        <button
          onClick={() => { setError(null); setModalOpen(true); }}
          className="px-4 py-2.5 bg-construction-600 hover:bg-construction-500 text-white font-extrabold rounded-xl shadow-md text-xs uppercase tracking-wider flex items-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add Staff Member</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <p className="col-span-2 text-center py-8 text-xs text-slate-400">Loading accounts...</p>
        ) : (
          staffList.map((s) => {
            const isOwner = s.role === 'owner';
            return (
              <div key={s._id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-base text-navy-950">{s.name}</h3>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        isOwner ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {s.role}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{s.email} • {s.phone}</p>
                  </div>

                  {!isOwner && (
                    <button
                      onClick={() => handleToggleStatus(s._id, s.name, isOwner)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                        s.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {s.isActive ? 'Active' : 'Deactivated'}
                    </button>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <span className="text-xs font-bold text-slate-700 block">Assigned Module Permissions:</span>
                  {isOwner ? (
                    <p className="text-xs text-slate-500 italic">Owner has complete unrestricted access across all modules.</p>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      {AVAILABLE_PERMISSIONS.map((perm) => {
                        const has = s.permissions?.includes(perm.id);
                        return (
                          <button
                            key={perm.id}
                            onClick={() => handleTogglePermission(s._id, s.permissions || [], perm.id)}
                            className={`p-2 rounded-lg border text-left flex items-center justify-between transition ${
                              has ? 'bg-construction-50 border-construction-300 text-construction-900 font-bold' : 'bg-slate-50 border-slate-200 text-slate-400'
                            }`}
                          >
                            <span>{perm.label}</span>
                            {has ? <Check className="w-3.5 h-3.5 text-construction-600" /> : <span className="text-[10px]">Off</span>}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-4">
            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-black text-navy-950">Add Staff Account</h3>

            {error && (
              <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleCreateStaff} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Staff Full Name *</label>
                <input
                  type="text"
                  required
                  value={newStaff.name}
                  onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                  placeholder="e.g. Ramesh Verma"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Work Email *</label>
                <input
                  type="email"
                  required
                  value={newStaff.email}
                  onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                  placeholder="ramesh@shreeconstruction.com"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mobile Phone *</label>
                <input
                  type="tel"
                  required
                  value={newStaff.phone}
                  onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })}
                  placeholder="9826054321"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Temporary Password (Min 6 chars) *</label>
                <input
                  type="password"
                  required
                  minLength="6"
                  value={newStaff.password}
                  onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
                />
              </div>

              <div className="pt-2">
                <label className="block font-semibold text-slate-700 mb-2">Initial Permissions:</label>
                <div className="grid grid-cols-2 gap-2">
                  {AVAILABLE_PERMISSIONS.map((perm) => {
                    const checked = newStaff.permissions.includes(perm.id);
                    return (
                      <label key={perm.id} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewStaff({ ...newStaff, permissions: [...newStaff.permissions, perm.id] });
                            } else {
                              setNewStaff({ ...newStaff, permissions: newStaff.permissions.filter(p => p !== perm.id) });
                            }
                          }}
                          className="w-3.5 h-3.5 text-construction-600 rounded"
                        />
                        <span className="text-[11px] font-semibold">{perm.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 bg-slate-100 rounded-xl font-bold text-slate-600">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-construction-600 text-white rounded-xl font-bold hover:bg-construction-500">
                  Create Staff Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}