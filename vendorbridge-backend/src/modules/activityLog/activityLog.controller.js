import { ActivityLog } from './activityLog.model.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/ApiResponse.js';

export const getActivityLogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, entityType, entityId } = req.query;
  const filter = {};

  if (entityType) filter.entityType = entityType;
  if (entityId) filter.entityId = entityId;

  // Admin gets unfiltered audit view; other roles only see actions performed by themselves
  if (req.user.role !== 'admin') {
    filter.performedByRef = req.user._id;
  }

  const skip = (page - 1) * limit;
  const [logs, total] = await Promise.all([
    ActivityLog.find(filter)
      .populate('performedByRef', 'name email role')
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(Number(limit)),
    ActivityLog.countDocuments(filter),
  ]);

  return res.status(200).json(
    ApiResponse.success(logs, 'Activity logs retrieved', 200, {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / limit) || 1,
    })
  );
});
