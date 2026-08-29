import { Approval } from './approval.model.js';
import { Quotation } from '../quotation/quotation.model.js';
import { PurchaseOrder } from '../purchaseOrder/purchaseOrder.model.js';
import { canTransitionApproval } from './approval.stateMachine.js';
import { generateSequenceNumber } from '../../utils/generateSequenceNumber.js';
import { ApiError } from '../../utils/ApiError.js';
import { recordActivity } from '../activityLog/activityLog.service.js';
import { createNotification } from '../notification/notification.service.js';

export const listApprovals = async (queryFilters, currentUser) => {
  const { page = 1, limit = 20, status } = queryFilters;
  const filter = {};

  if (status) {
    filter.status = status;
  }

  // Manager sees assigned or all pending if not explicitly targeted
  if (currentUser.role === 'manager' && queryFilters.ownOnly === 'true') {
    filter.approverRef = currentUser._id;
  }

  const skip = (page - 1) * limit;
  const [approvals, total] = await Promise.all([
    Approval.find(filter)
      .populate({
        path: 'rfqRef',
        select: 'title description deadline status',
      })
      .populate({
        path: 'quotationRef',
        populate: { path: 'vendorRef', select: 'companyName contactPerson phone email rating' },
      })
      .populate('requestedByRef', 'name email role')
      .populate('approverRef', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Approval.countDocuments(filter),
  ]);

  return {
    approvals,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
};

export const processApprovalDecision = async (approvalId, { decision, remarks }, managerUser) => {
  const approval = await Approval.findById(approvalId)
    .populate('rfqRef')
    .populate('quotationRef');

  if (!approval) {
    throw ApiError.notFound('Approval request not found');
  }

  canTransitionApproval(approval.status, decision);

  approval.status = decision;
  approval.remarks = remarks || '';
  approval.approverRef = managerUser._id;
  approval.decidedAt = new Date();
  await approval.save();

  await recordActivity({
    entityType: 'Approval',
    entityId: approval._id,
    action: `APPROVAL_${decision.toUpperCase()}`,
    performedByRef: managerUser._id,
    metadata: { decision, remarks },
  });

  let createdPO = null;

  if (decision === 'approved') {
    // 1. Auto-generate Purchase Order
    const poNumber = await generateSequenceNumber('PO');
    const quotation = approval.quotationRef;

    createdPO = await PurchaseOrder.create({
      poNumber,
      rfqRef: approval.rfqRef._id,
      quotationRef: quotation._id,
      vendorRef: quotation.vendorRef,
      items: quotation.items.map((it) => ({
        itemName: it.itemName,
        unitPrice: it.unitPrice,
        quantity: it.quantity,
        lineTotal: it.lineTotal,
      })),
      totalAmount: quotation.totalAmount,
      status: 'issued',
      issuedByRef: approval.requestedByRef,
    });

    await recordActivity({
      entityType: 'PurchaseOrder',
      entityId: createdPO._id,
      action: 'PO_AUTO_GENERATED',
      performedByRef: managerUser._id,
      metadata: { poNumber: createdPO.poNumber, totalAmount: createdPO.totalAmount },
    });

    // Notify Procurement Officer
    await createNotification({
      userRef: approval.requestedByRef,
      type: 'APPROVAL_DECISION',
      message: `Approval APPROVED for RFQ "${approval.rfqRef.title}". PO ${poNumber} auto-generated.`,
      relatedEntity: { type: 'PurchaseOrder', id: createdPO._id },
    });

    // Notify Vendor
    const vendorPopulated = await Quotation.findById(quotation._id).populate('vendorRef');
    if (vendorPopulated.vendorRef?.userRef) {
      await createNotification({
        userRef: vendorPopulated.vendorRef.userRef,
        type: 'PO_ISSUED',
        message: `Your quotation for RFQ "${approval.rfqRef.title}" was approved! PO ${poNumber} has been issued.`,
        relatedEntity: { type: 'PurchaseOrder', id: createdPO._id },
      });
    }
  } else {
    // If rejected, transition quotation to rejected so another quotation can be shortlisted
    await Quotation.findByIdAndUpdate(approval.quotationRef._id, { status: 'rejected' });

    // Notify Procurement Officer
    await createNotification({
      userRef: approval.requestedByRef,
      type: 'APPROVAL_DECISION',
      message: `Approval REJECTED for RFQ "${approval.rfqRef.title}". Remarks: ${remarks}`,
      relatedEntity: { type: 'Approval', id: approval._id },
    });
  }

  return { approval, purchaseOrder: createdPO };
};
