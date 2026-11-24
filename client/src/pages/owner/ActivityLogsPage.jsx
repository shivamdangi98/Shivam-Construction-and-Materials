import React, { useState, useEffect } from 'react';
import { Activity, Clock, Shield } from 'lucide-react';
import api from '../../services/api';

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await api.get('/analytics/logs');
      if (res.success) setLogs(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h1 className="text-2xl font-black text-navy-950">Security & Operational Audit Logs</h1>
        <p className="text-xs text-slate-500 mt-0.5">Track administrative changes, staff actions, status updates, and catalog alterations</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[11px]">
              <tr>
                <th className="p-4">Action</th>
                <th className="p-4">Staff / Admin Performer</th>
                <th className="p-4">Target Type</th>
                <th className="p-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-slate-400">Loading logs...</td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-slate-500">No activity logs recorded yet.</td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/70 transition">
                    <td className="p-4">
                      <span className="font-mono font-bold text-navy-950 px-2 py-0.5 bg-slate-100 rounded">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-4 font-semibold text-slate-800">{log.performerName}</td>
                    <td className="p-4 text-slate-600">{log.targetType}</td>
                    <td className="p-4 text-slate-400">
                      {new Date(log.createdAt).toLocaleString('en-IN')}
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