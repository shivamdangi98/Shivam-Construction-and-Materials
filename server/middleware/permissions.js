import { ROLES } from '../config/constants.js';
import { sendError } from '../utils/apiResponse.js';

export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required', 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      return sendError(res, `Forbidden: role '${req.user.role}' cannot access this resource`, 403);
    }

    next();
  };
};

export const ownerOnly = (req, res, next) => {
  if (!req.user || req.user.role !== ROLES.OWNER) {
    return sendError(res, 'Forbidden: This action requires Owner / Super-Admin authority', 403);
  }
  next();
};

export const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required', 401);
    }

    // Owner has unrestricted access across all modules
    if (req.user.role === ROLES.OWNER) {
      return next();
    }

    // Admin / Staff must have the explicit permission granted
    if (req.user.role === ROLES.ADMIN) {
      if (req.user.permissions && req.user.permissions.includes(permission)) {
        return next();
      }
      return sendError(res, `Forbidden: You do not possess '${permission}' permission`, 403);
    }

    return sendError(res, 'Forbidden: Customer accounts cannot access administrative APIs', 403);
  };
};