import cron from 'node-cron';
import { RFQ } from '../modules/rfq/rfq.model.js';
import { logger } from '../utils/logger.js';
import { recordActivity } from '../modules/activityLog/activityLog.service.js';

/**
 * Initializes cron jobs for the application.
 * Runs every 10 minutes to auto-close published RFQs whose deadline has passed.
 */
export const initCronJobs = () => {
  const task = cron.schedule('*/10 * * * *', async () => {
    try {
      const now = new Date();
      const expiredRFQs = await RFQ.find({
        status: 'published',
        deadline: { $lt: now },
      });

      if (expiredRFQs.length > 0) {
        logger.info(`⏰ Auto-closing ${expiredRFQs.length} expired RFQ(s)...`);

        for (const rfq of expiredRFQs) {
          rfq.status = 'closed';
          await rfq.save();

          await recordActivity({
            entityType: 'RFQ',
            entityId: rfq._id,
            action: 'RFQ_AUTO_CLOSED_DEADLINE',
            performedByRef: rfq.createdByRef,
            metadata: { deadline: rfq.deadline, autoClosedAt: now },
          });
        }
      }
    } catch (error) {
      logger.error(`Error in RFQ deadline cron job: ${error.message}`);
    }
  });

  return task;
};
