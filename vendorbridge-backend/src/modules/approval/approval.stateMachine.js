import { ApiError } from '../../utils/ApiError.js';

export const APPROVAL_TRANSITIONS = {
  pending: ['approved', 'rejected'],
  approved: [],
  rejected: [],
};

export const canTransitionApproval = (currentStatus, nextStatus) => {
  const allowed = APPROVAL_TRANSITIONS[currentStatus] || [];
  if (!allowed.includes(nextStatus)) {
    throw ApiError.conflict(
      `Illegal Approval status transition from '${currentStatus}' to '${nextStatus}'. Allowed transitions: [${allowed.join(', ')}]`
    );
  }
  return true;
};
