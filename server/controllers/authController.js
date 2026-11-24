import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { AdminActivity } from '../models/AdminActivity.js';
import { ROLES } from '../config/constants.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

const generateTokenAndSetCookie = (res, user) => {
  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || 'secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: (parseInt(process.env.COOKIE_EXPIRES_DAYS) || 7) * 24 * 60 * 60 * 1000
  };

  res.cookie('token', token, cookieOptions);
  return token;
};

export const registerCustomer = async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return sendError(res, 'An account with this email already exists.', 400);
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      phone,
      password,
      role: ROLES.CUSTOMER,
      permissions: [],
      isActive: true,
      lastLogin: new Date()
    });

    const token = generateTokenAndSetCookie(res, user);

    return sendSuccess(res, 'Registration successful', {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        permissions: user.permissions
      },
      token
    }, 201);
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password, expectedRole } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return sendError(res, 'Invalid email or password', 401);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return sendError(res, 'Invalid email or password', 401);
    }

    if (!user.isActive) {
      return sendError(res, 'Your account has been deactivated. Please contact support.', 403);
    }

    // Role boundary guard
    if (expectedRole && expectedRole !== user.role) {
      if (expectedRole === ROLES.OWNER && user.role !== ROLES.OWNER) {
        return sendError(res, 'Access denied: You are not authorized as Owner', 403);
      }
      if (expectedRole === ROLES.ADMIN && user.role !== ROLES.ADMIN && user.role !== ROLES.OWNER) {
        return sendError(res, 'Access denied: You are not authorized as Staff/Admin', 403);
      }
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateTokenAndSetCookie(res, user);

    return sendSuccess(res, 'Login successful', {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        permissions: user.permissions
      },
      token
    });
  } catch (error) {
    next(error);
  }
};

export const logoutUser = (req, res) => {
  res.cookie('token', 'none', {
    httpOnly: true,
    expires: new Date(Date.now() + 5 * 1000)
  });
  return sendSuccess(res, 'Successfully logged out');
};

export const getMe = async (req, res) => {
  return sendSuccess(res, 'Current user profile', {
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
      role: req.user.role,
      permissions: req.user.permissions
    }
  });
};