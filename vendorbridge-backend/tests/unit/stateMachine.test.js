import { canTransitionRFQ } from '../../src/modules/rfq/rfq.stateMachine.js';
import { canTransitionQuotation } from '../../src/modules/quotation/quotation.stateMachine.js';
import { canTransitionApproval } from '../../src/modules/approval/approval.stateMachine.js';
import { canTransitionPO } from '../../src/modules/purchaseOrder/po.stateMachine.js';
import { canTransitionInvoice } from '../../src/modules/invoice/invoice.stateMachine.js';

describe('Finite State Machine Transition Tests', () => {
  describe('RFQ State Machine', () => {
    it('allows valid transitions: draft -> published, draft -> cancelled, published -> closed', () => {
      expect(canTransitionRFQ('draft', 'published')).toBe(true);
      expect(canTransitionRFQ('draft', 'cancelled')).toBe(true);
      expect(canTransitionRFQ('published', 'closed')).toBe(true);
      expect(canTransitionRFQ('published', 'cancelled')).toBe(true);
    });

    it('rejects illegal RFQ transitions with 409 ApiError', () => {
      expect(() => canTransitionRFQ('draft', 'closed')).toThrow();
      expect(() => canTransitionRFQ('closed', 'published')).toThrow();
      expect(() => canTransitionRFQ('cancelled', 'draft')).toThrow();
    });
  });

  describe('Quotation State Machine', () => {
    it('allows valid transitions: submitted -> revised, submitted -> shortlisted, revised -> shortlisted', () => {
      expect(canTransitionQuotation('submitted', 'revised')).toBe(true);
      expect(canTransitionQuotation('submitted', 'shortlisted')).toBe(true);
      expect(canTransitionQuotation('revised', 'shortlisted')).toBe(true);
      expect(canTransitionQuotation('shortlisted', 'rejected')).toBe(true);
    });

    it('rejects illegal Quotation transitions', () => {
      expect(() => canTransitionQuotation('shortlisted', 'submitted')).toThrow();
      expect(() => canTransitionQuotation('rejected', 'shortlisted')).toThrow();
    });
  });

  describe('Approval State Machine', () => {
    it('allows valid transitions: pending -> approved, pending -> rejected', () => {
      expect(canTransitionApproval('pending', 'approved')).toBe(true);
      expect(canTransitionApproval('pending', 'rejected')).toBe(true);
    });

    it('rejects illegal Approval transitions from terminal states', () => {
      expect(() => canTransitionApproval('approved', 'pending')).toThrow();
      expect(() => canTransitionApproval('rejected', 'approved')).toThrow();
    });
  });

  describe('Purchase Order State Machine', () => {
    it('allows valid PO transitions: issued -> acknowledged -> completed, issued -> cancelled', () => {
      expect(canTransitionPO('issued', 'acknowledged')).toBe(true);
      expect(canTransitionPO('acknowledged', 'completed')).toBe(true);
      expect(canTransitionPO('issued', 'cancelled')).toBe(true);
      expect(canTransitionPO('acknowledged', 'cancelled')).toBe(true);
    });

    it('rejects invalid PO transitions', () => {
      expect(() => canTransitionPO('issued', 'completed')).toThrow();
      expect(() => canTransitionPO('completed', 'issued')).toThrow();
    });
  });

  describe('Invoice State Machine', () => {
    it('allows valid Invoice transitions: generated -> sent -> paid, generated -> paid', () => {
      expect(canTransitionInvoice('generated', 'sent')).toBe(true);
      expect(canTransitionInvoice('sent', 'paid')).toBe(true);
      expect(canTransitionInvoice('generated', 'paid')).toBe(true);
    });

    it('rejects invalid Invoice transitions', () => {
      expect(() => canTransitionInvoice('paid', 'generated')).toThrow();
      expect(() => canTransitionInvoice('paid', 'sent')).toThrow();
    });
  });
});
