import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ROLES } from '../config/constants.js';
import { sendError } from '../utils/apiResponse.js';

export const protect = async (req, res, next) => {
  let token;

  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return sendError(res, 'Not authorized. Please log in.', 401);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const user = await User.findById(decoded.id).select('+password');

    if (!user) {
      return sendError(res, 'User session expired or no longer exists.', 401);
    }

    if (!user.isActive) {
      return sendError(res, 'Your account has been deactivated. Contact admin.', 403);
    }

    // Block unverified customers
    if (user.role === ROLES.CUSTOMER && !user.isVerified) {
      return sendError(res, 'Your account is pending verification by the Administrator.', 403);
    }

    req.user = user;
    next();
  } catch (error) {
    return sendError(res, 'Authentication token is invalid or has expired.', 401);
  }
};

export const optionalAuth = async (req, res, next) => {
  let token;
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
      const user = await User.findById(decoded.id);
      if (user && user.isActive) {
        req.user = user;
      }
    } catch {
      // Ignore
    }
  }
  next();
};