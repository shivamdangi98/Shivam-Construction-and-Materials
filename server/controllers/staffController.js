import { User } from '../models/User.js';
import { AdminActivity } from '../models/AdminActivity.js';
import { ROLES, ALL_PERMISSIONS } from '../config/constants.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export const getStaff = async (req, res, next) => {
  try {
    const staff = await User.find({ role: { $in: [ROLES.ADMIN, ROLES.OWNER] } }).sort({ createdAt: -1 });
    return sendSuccess(res, 'Staff members retrieved', staff);
  } catch (error) {
    next(error);
  }
};

export const createStaff = async (req, res, next) => {
  try {
    const { name, email, phone, password, permissions } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return sendError(res, 'User with this email already exists', 400);
    }

    // Validate permissions array
    const validPermissions = (permissions || []).filter(p => ALL_PERMISSIONS.includes(p));

    const staff = await User.create({
      name,
      email: email.toLowerCase(),
      phone,
      password,
      role: ROLES.ADMIN,
      permissions: validPermissions,
      isActive: true
    });

    await AdminActivity.create({
      performedBy: req.user._id,
      performerName: req.user.name,
      action: 'CREATE_STAFF_ACCOUNT',
      targetType: 'User',
      targetId: staff._id.toString(),
      metadata: { staffEmail: staff.email, permissions: validPermissions }
    });

    return sendSuccess(res, 'Staff account created successfully', staff, 201);
  } catch (error) {
    next(error);
  }
};

export const updateStaffPermissions = async (req, res, next) => {
  try {
    const { permissions } = req.body;
    const targetUser = await User.findById(req.params.id);

    if (!targetUser) {
      return sendError(res, 'Staff member not found', 404);
    }

    if (targetUser.role === ROLES.OWNER) {
      return sendError(res, 'Cannot modify permissions of the Owner account', 400);
    }

    const validPermissions = (permissions || []).filter(p => ALL_PERMISSIONS.includes(p));
    targetUser.permissions = validPermissions;
    await targetUser.save();

    await AdminActivity.create({
      performedBy: req.user._id,
      performerName: req.user.name,
      action: 'UPDATE_STAFF_PERMISSIONS',
      targetType: 'User',
      targetId: targetUser._id.toString(),
      metadata: { staffEmail: targetUser.email, newPermissions: validPermissions }
    });

    return sendSuccess(res, 'Staff permissions updated', targetUser);
  } catch (error) {
    next(error);
  }
};

export const toggleStaffStatus = async (req, res, next) => {
  try {
    const targetUser = await User.findById(req.params.id);

    if (!targetUser) {
      return sendError(res, 'User not found', 404);
    }

    if (targetUser.role === ROLES.OWNER) {
      return sendError(res, 'Owner account cannot be deactivated or locked', 400);
    }

    targetUser.isActive = !targetUser.isActive;
    await targetUser.save();

    await AdminActivity.create({
      performedBy: req.user._id,
      performerName: req.user.name,
      action: targetUser.isActive ? 'ACTIVATE_STAFF' : 'DEACTIVATE_STAFF',
      targetType: 'User',
      targetId: targetUser._id.toString(),
      metadata: { staffEmail: targetUser.email, isActive: targetUser.isActive }
    });

    return sendSuccess(res, `Staff account ${targetUser.isActive ? 'activated' : 'deactivated'}`, targetUser);
  } catch (error) {
    next(error);
  }
};