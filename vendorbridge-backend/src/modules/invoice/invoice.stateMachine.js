import { ApiError } from '../../utils/ApiError.js';

export const INVOICE_TRANSITIONS = {
  generated: ['sent', 'paid'],
  sent: ['paid'],
  paid: [],
};

export const canTransitionInvoice = (currentStatus, nextStatus) => {
  const allowed = INVOICE_TRANSITIONS[currentStatus] || [];
  if (!allowed.includes(nextStatus)) {
    throw ApiError.conflict(
      `Illegal Invoice status transition from '${currentStatus}' to '${nextStatus}'. Allowed transitions: [${allowed.join(', ')}]`
    );
  }
  return true;
};
