import { ActivityLog } from './activityLog.model.js';
import { logger } from '../../utils/logger.js';

export const recordActivity = async ({
  entityType,
  entityId,
  action,
  performedByRef,
  metadata = {},
}) => {
  try {
    const log = await ActivityLog.create({
      entityType,
      entityId,
      action,
      performedByRef,
      metadata,
      timestamp: new Date(),
    });
    return log;
  } catch (error) {
    logger.error(`Failed to write activity log: ${error.message}`);
    // Non-blocking so business transaction isn't aborted on log failure
    return null;
  }
};
