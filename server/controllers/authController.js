import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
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

    // Client accounts are created unverified by default. Admin must approve them!
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      phone,
      password,
      role: ROLES.CUSTOMER,
      permissions: [],
      isActive: true,
      isVerified: false
    });

    return sendSuccess(res, 'Registration submitted! Your account is pending administrator verification before you can access the platform.', {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isVerified: false
      },
      pendingVerification: true
    }, 201);
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password, expectedRole } = req.body;
    const identifier = (email || '').trim().toLowerCase();
    const digitsOnly = identifier.replace(/[^0-9]/g, '');

    const user = await User.findOne({
      $or: [
        { email: identifier },
        ...(digitsOnly.length >= 10
          ? [
              { phone: digitsOnly },
              { phone: `+91${digitsOnly.slice(-10)}` },
              { phone: digitsOnly.slice(-10) }
            ]
          : [])
      ]
    }).select('+password');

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
    if (expectedRole) {
      if (expectedRole === 'admin' && user.role !== ROLES.OWNER && user.role !== ROLES.ADMIN) {
        return sendError(res, 'Access denied: You are not authorized as an Administrator', 403);
      }
      if (expectedRole === 'customer' && user.role !== ROLES.CUSTOMER) {
        return sendError(res, 'Please use the Administrator login portal', 403);
      }
    }

    // CLIENT VERIFICATION CHECK: Admin must have approved the client
    if (user.role === ROLES.CUSTOMER && !user.isVerified) {
      return sendError(
        res,
        'Your account is currently pending verification by the Administrator. Access is restricted until an admin verifies your profile. Please contact support on WhatsApp for quick approval.',
        403
      );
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
        isVerified: user.isVerified,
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
      isVerified: req.user.isVerified,
      permissions: req.user.permissions
    }
  });
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const update = {};
    if (name) update.name = name.trim();
    if (phone) update.phone = phone.trim();

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      update,
      { new: true, runValidators: true }
    );

    return sendSuccess(res, 'Profile updated successfully', {
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        isVerified: updatedUser.isVerified,
        permissions: updatedUser.permissions
      }
    });
  } catch (error) {
    next(error);
  }
};