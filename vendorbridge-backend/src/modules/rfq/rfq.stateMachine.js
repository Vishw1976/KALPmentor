import { ApiError } from '../../utils/ApiError.js';

export const RFQ_TRANSITIONS = {
  draft: ['published', 'cancelled'],
  published: ['closed', 'cancelled'],
  closed: [],
  cancelled: [],
};

export const canTransitionRFQ = (currentStatus, nextStatus) => {
  const allowed = RFQ_TRANSITIONS[currentStatus] || [];
  if (!allowed.includes(nextStatus)) {
    throw ApiError.conflict(
      `Illegal RFQ status transition from '${currentStatus}' to '${nextStatus}'. Allowed transitions: [${allowed.join(', ')}]`
    );
  }
  return true;
};
