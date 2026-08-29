import { Notification } from './notification.model.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import { ApiError } from '../../utils/ApiError.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, isRead } = req.query;
  const filter = { userRef: req.user._id };

  if (isRead !== undefined) {
    filter.isRead = isRead === 'true' || isRead === true;
  }

  const skip = (page - 1) * limit;
  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Notification.countDocuments(filter),
    Notification.countDocuments({ userRef: req.user._id, isRead: false }),
  ]);

  return res.status(200).json(
    ApiResponse.success(notifications, 'Notifications retrieved', 200, {
      page: Number(page),
      limit: Number(limit),
      total,
      unreadCount,
      pages: Math.ceil(total / limit) || 1,
    })
  );
});

export const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({
    _id: req.params.id,
    userRef: req.user._id,
  });

  if (!notification) {
    throw ApiError.notFound('Notification not found');
  }

  notification.isRead = true;
  await notification.save();

  return res.status(200).json(ApiResponse.success(notification, 'Notification marked as read'));
});

export const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { userRef: req.user._id, isRead: false },
    { $set: { isRead: true } }
  );

  return res.status(200).json(ApiResponse.success(null, 'All notifications marked as read'));
});
