import { Notification } from './notification.model.js';
import { emitToUser, emitToRole } from '../../sockets/notification.socket.js';
import { logger } from '../../utils/logger.js';

export const createNotification = async ({
  userRef,
  type,
  message,
  relatedEntity,
  targetRole,
}) => {
  try {
    const notif = await Notification.create({
      userRef,
      type,
      message,
      relatedEntity,
    });

    // Real-time broadcast
    if (userRef) {
      emitToUser(userRef.toString(), 'notification:new', notif);
    }
    if (targetRole) {
      emitToRole(targetRole, 'notification:role', notif);
    }

    return notif;
  } catch (error) {
    logger.error(`Error sending notification: ${error.message}`);
    return null;
  }
};
