import { BusinessSettings } from '../models/BusinessSettings.js';
import { AdminActivity } from '../models/AdminActivity.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export const getSettings = async (req, res, next) => {
  try {
    let settings = await BusinessSettings.findOne();
    if (!settings) {
      settings = await BusinessSettings.create({});
    }
    return sendSuccess(res, 'Business settings retrieved', settings);
  } catch (error) {
    next(error);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    let settings = await BusinessSettings.findOne();
    if (!settings) {
      settings = new BusinessSettings(req.body);
    } else {
      Object.assign(settings, req.body);
    }
    await settings.save();

    await AdminActivity.create({
      performedBy: req.user._id,
      performerName: req.user.name,
      action: 'UPDATE_BUSINESS_SETTINGS',
      targetType: 'BusinessSettings',
      targetId: settings._id.toString(),
      metadata: { updatedBy: req.user.email }
    });

    return sendSuccess(res, 'Business settings updated successfully', settings);
  } catch (error) {
    next(error);
  }
};