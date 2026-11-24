import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ allowedRoles = [], requiredPermission = null, redirectPath = '/login' }) {
  const { user, loading, isAuthenticated, hasPermission } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-construction-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-slate-600">Verifying session permissions...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={redirectPath} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // If owner tries to access staff, allow. If customer tries to access admin, bounce.
    if (user.role !== 'owner') {
      return <Navigate to="/" replace />;
    }
  }

  if (requiredPermission && !hasPermission(requiredPermission)) {
    return (
      <div className="max-w-xl mx-auto my-16 p-8 bg-white border border-rose-200 rounded-2xl shadow-sm text-center">
        <h2 className="text-xl font-bold text-rose-600 mb-2">Access Denied</h2>
        <p className="text-sm text-slate-600 mb-4">
          You do not have the required <strong>'{requiredPermission}'</strong> permission assigned to your account.
        </p>
        <Navigate to="/admin/dashboard" replace />
      </div>
    );
  }

  return <Outlet />;
}