import { User } from './user.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { recordActivity } from '../activityLog/activityLog.service.js';

export const listUsers = async ({ page = 1, limit = 20, search, role, status }) => {
  const query = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  if (role) {
    query.role = role;
  }

  if (status !== undefined) {
    query.isActive = status === 'true' || status === true;
  }

  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find(query)
      .populate('vendorProfileRef')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    User.countDocuments(query),
  ]);

  return {
    users,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
};

export const updateUserRoleAndStatus = async (userId, data, adminUser) => {
  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  const oldValues = { role: user.role, isActive: user.isActive };

  if (data.role) user.role = data.role;
  if (data.isActive !== undefined) user.isActive = data.isActive;

  await user.save();

  await recordActivity({
    entityType: 'User',
    entityId: user._id,
    action: 'USER_ROLE_OR_STATUS_UPDATED',
    performedByRef: adminUser._id,
    metadata: { before: oldValues, after: { role: user.role, isActive: user.isActive } },
  });

  return user;
};
