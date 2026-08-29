import { ApiError } from '../../utils/ApiError.js';

export const QUOTATION_TRANSITIONS = {
  submitted: ['revised', 'shortlisted', 'rejected'],
  revised: ['shortlisted', 'rejected'],
  shortlisted: ['rejected'], // Rejected if manager disapproves
  rejected: [],
};

export const canTransitionQuotation = (currentStatus, nextStatus) => {
  const allowed = QUOTATION_TRANSITIONS[currentStatus] || [];
  if (!allowed.includes(nextStatus)) {
    throw ApiError.conflict(
      `Illegal Quotation status transition from '${currentStatus}' to '${nextStatus}'. Allowed transitions: [${allowed.join(', ')}]`
    );
  }
  return true;
};
