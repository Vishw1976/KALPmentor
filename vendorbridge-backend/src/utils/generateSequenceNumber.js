import { Counter } from '../modules/counter/counter.model.js';

/**
 * Generate sequential IDs like PO-2026-000142 or INV-2026-000142
 * @param {'PO' | 'INV' | 'RFQ'} prefix
 * @returns {Promise<string>}
 */
export const generateSequenceNumber = async (prefix) => {
  const currentYear = new Date().getFullYear();
  const counterKey = `${prefix}_${currentYear}`;

  const counter = await Counter.findOneAndUpdate(
    { key: counterKey },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  const paddedSeq = String(counter.seq).padStart(6, '0');
  return `${prefix}-${currentYear}-${paddedSeq}`;
};
