import { User } from '../models/User.js';
import { AdminActivity } from '../models/AdminActivity.js';
import { ROLES } from '../config/constants.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export const getClients = async (req, res, next) => {
  try {
    const clients = await User.find({ role: ROLES.CUSTOMER }).sort({ createdAt: -1 });
    return sendSuccess(res, 'Clients retrieved successfully', clients);
  } catch (error) {
    next(error);
  }
};

export const verifyClient = async (req, res, next) => {
  try {
    const client = await User.findById(req.params.id);
    if (!client || client.role !== ROLES.CUSTOMER) {
      return sendError(res, 'Client not found', 404);
    }

    client.isVerified = !client.isVerified;
    await client.save();

    await AdminActivity.create({
      performedBy: req.user._id,
      performerName: req.user.name,
      action: client.isVerified ? 'APPROVE_CLIENT' : 'REVOKE_CLIENT_ACCESS',
      targetType: 'User',
      targetId: client._id.toString(),
      metadata: { clientEmail: client.email, isVerified: client.isVerified }
    });

    return sendSuccess(res, `Client ${client.isVerified ? 'verified and granted platform access' : 'access revoked'}`, client);
  } catch (error) {
    next(error);
  }
};

export const deleteClient = async (req, res, next) => {
  try {
    const client = await User.findById(req.params.id);
    if (!client || client.role !== ROLES.CUSTOMER) {
      return sendError(res, 'Client not found', 404);
    }

    await User.findByIdAndDelete(req.params.id);

    await AdminActivity.create({
      performedBy: req.user._id,
      performerName: req.user.name,
      action: 'DELETE_CLIENT',
      targetType: 'User',
      targetId: client._id.toString(),
      metadata: { clientEmail: client.email }
    });

    return sendSuccess(res, 'Client record removed successfully');
  } catch (error) {
    next(error);
  }
};