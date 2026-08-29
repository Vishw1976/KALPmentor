import { ApiError } from '../../utils/ApiError.js';

export const PO_TRANSITIONS = {
  issued: ['acknowledged', 'cancelled'],
  acknowledged: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

export const canTransitionPO = (currentStatus, nextStatus) => {
  const allowed = PO_TRANSITIONS[currentStatus] || [];
  if (!allowed.includes(nextStatus)) {
    throw ApiError.conflict(
      `Illegal Purchase Order status transition from '${currentStatus}' to '${nextStatus}'. Allowed transitions: [${allowed.join(', ')}]`
    );
  }
  return true;
};
