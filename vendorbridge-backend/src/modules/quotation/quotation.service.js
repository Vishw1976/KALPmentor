import { Quotation } from './quotation.model.js';
import { RFQ } from '../rfq/rfq.model.js';
import { Vendor } from '../vendors/vendor.model.js';
import { Approval } from '../approval/approval.model.js';
import { canTransitionQuotation } from './quotation.stateMachine.js';
import { ApiError } from '../../utils/ApiError.js';
import { recordActivity } from '../activityLog/activityLog.service.js';
import { createNotification } from '../notification/notification.service.js';

export const submitQuotation = async (rfqId, quoteData, currentUser) => {
  const vendorId = currentUser.vendorProfileRef?._id || currentUser.vendorProfileRef;
  if (!vendorId) {
    throw ApiError.forbidden('User does not have an associated vendor profile');
  }

  const vendor = await Vendor.findById(vendorId);
  if (!vendor || vendor.status !== 'approved') {
    throw ApiError.forbidden('Only approved vendors can submit quotations');
  }

  const rfq = await RFQ.findById(rfqId);
  if (!rfq) {
    throw ApiError.notFound('RFQ not found');
  }

  if (rfq.status !== 'published') {
    throw ApiError.conflict(`Cannot submit quotation. RFQ is currently '${rfq.status}'`);
  }

  if (new Date() > new Date(rfq.deadline)) {
    throw ApiError.badRequest('Submission deadline for this RFQ has already passed');
  }

  const isInvited = rfq.invitedVendorRefs.some(
    (v) => v.toString() === vendorId.toString()
  );
  if (!isInvited) {
    throw ApiError.forbidden('Your company was not invited to quote for this RFQ');
  }

  // Calculate line items and total amount
  let computedTotal = 0;
  const processedItems = quoteData.items.map((item) => {
    const lineTotal = item.unitPrice * item.quantity;
    computedTotal += lineTotal;
    return {
      itemName: item.itemName,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      lineTotal,
    };
  });

  const existingQuote = await Quotation.findOne({ rfqRef: rfqId, vendorRef: vendorId });
  if (existingQuote) {
    throw ApiError.conflict(
      'Quotation already submitted for this RFQ. Use the revision endpoint to edit your quotation.'
    );
  }

  const quotation = await Quotation.create({
    rfqRef: rfqId,
    vendorRef: vendorId,
    items: processedItems,
    totalAmount: computedTotal,
    deliveryTimelineDays: quoteData.deliveryTimelineDays,
    notes: quoteData.notes || '',
    attachments: quoteData.attachments || [],
    status: 'submitted',
    version: 1,
  });

  await recordActivity({
    entityType: 'Quotation',
    entityId: quotation._id,
    action: 'QUOTATION_SUBMITTED',
    performedByRef: currentUser._id,
    metadata: { totalAmount: computedTotal, version: 1 },
  });

  // Notify the procurement officer
  await createNotification({
    userRef: rfq.createdByRef,
    type: 'QUOTATION_SUBMITTED',
    message: `Vendor ${vendor.companyName} submitted a quotation for RFQ: "${rfq.title}"`,
    relatedEntity: { type: 'Quotation', id: quotation._id },
    targetRole: 'procurement_officer',
  });

  return quotation;
};

export const reviseQuotation = async (quotationId, updateData, currentUser) => {
  const quotation = await Quotation.findById(quotationId).populate('rfqRef');
  if (!quotation) {
    throw ApiError.notFound('Quotation not found');
  }

  const vendorId = (currentUser.vendorProfileRef?._id || currentUser.vendorProfileRef)?.toString();
  if (currentUser.role !== 'admin' && quotation.vendorRef.toString() !== vendorId) {
    throw ApiError.forbidden('You can only revise your own quotation');
  }

  if (quotation.status === 'shortlisted' || quotation.status === 'rejected') {
    throw ApiError.conflict(`Cannot revise quotation with status '${quotation.status}'`);
  }

  if (new Date() > new Date(quotation.rfqRef.deadline)) {
    throw ApiError.badRequest('Submission deadline for this RFQ has already passed. Revisions are locked.');
  }

  canTransitionQuotation(quotation.status, 'revised');

  if (updateData.items && updateData.items.length > 0) {
    let computedTotal = 0;
    quotation.items = updateData.items.map((item) => {
      const lineTotal = item.unitPrice * item.quantity;
      computedTotal += lineTotal;
      return {
        itemName: item.itemName,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        lineTotal,
      };
    });
    quotation.totalAmount = computedTotal;
  }

  if (updateData.deliveryTimelineDays) {
    quotation.deliveryTimelineDays = updateData.deliveryTimelineDays;
  }
  if (updateData.notes !== undefined) {
    quotation.notes = updateData.notes;
  }
  if (updateData.attachments) {
    quotation.attachments = updateData.attachments;
  }

  quotation.status = 'revised';
  quotation.version += 1;
  await quotation.save();

  await recordActivity({
    entityType: 'Quotation',
    entityId: quotation._id,
    action: 'QUOTATION_REVISED',
    performedByRef: currentUser._id,
    metadata: { version: quotation.version, totalAmount: quotation.totalAmount },
  });

  return quotation;
};

export const getQuotationsForRFQ = async (rfqId, currentUser) => {
  const rfq = await RFQ.findById(rfqId);
  if (!rfq) {
    throw ApiError.notFound('RFQ not found');
  }

  let filter = { rfqRef: rfqId };

  if (currentUser.role === 'vendor') {
    const vendorId = currentUser.vendorProfileRef?._id || currentUser.vendorProfileRef;
    filter.vendorRef = vendorId;
  }

  const quotations = await Quotation.find(filter)
    .populate('vendorRef', 'companyName gstNumber contactPerson phone email rating status')
    .sort({ totalAmount: 1, deliveryTimelineDays: 1 });

  // Calculate lowest price if multiple quotations exist for side-by-side comparison
  const lowestTotal = quotations.length > 0
    ? Math.min(...quotations.map((q) => q.totalAmount))
    : null;

  const enrichedQuotes = quotations.map((q) => {
    const obj = q.toObject();
    obj.isLowestPrice = lowestTotal !== null && obj.totalAmount === lowestTotal;
    return obj;
  });

  return {
    rfq,
    quotations: enrichedQuotes,
    lowestTotal,
  };
};

export const shortlistQuotation = async (quotationId, shortlistData, currentUser) => {
  const quotation = await Quotation.findById(quotationId).populate('rfqRef').populate('vendorRef');
  if (!quotation) {
    throw ApiError.notFound('Quotation not found');
  }

  canTransitionQuotation(quotation.status, 'shortlisted');

  // Check if an existing active approval already exists for this RFQ
  const existingPendingApproval = await Approval.findOne({
    rfqRef: quotation.rfqRef._id,
    status: 'pending',
  });
  if (existingPendingApproval) {
    throw ApiError.conflict('An approval request is already pending for this RFQ');
  }

  quotation.status = 'shortlisted';
  await quotation.save();

  // Create approval record
  const approval = await Approval.create({
    rfqRef: quotation.rfqRef._id,
    quotationRef: quotation._id,
    requestedByRef: currentUser._id,
    approverRef: shortlistData.approverRef || null,
    justification: shortlistData.justification || 'Shortlisted as best evaluated offer',
    status: 'pending',
  });

  await recordActivity({
    entityType: 'Quotation',
    entityId: quotation._id,
    action: 'QUOTATION_SHORTLISTED',
    performedByRef: currentUser._id,
    metadata: { approvalId: approval._id, totalAmount: quotation.totalAmount },
  });

  await recordActivity({
    entityType: 'Approval',
    entityId: approval._id,
    action: 'APPROVAL_REQUESTED',
    performedByRef: currentUser._id,
    metadata: { quotationId: quotation._id, rfqId: quotation.rfqRef._id },
  });

  // Notify Managers
  await createNotification({
    userRef: shortlistData.approverRef || null,
    type: 'APPROVAL_REQUESTED',
    message: `New approval requested for RFQ: "${quotation.rfqRef.title}" (${quotation.vendorRef.companyName})`,
    relatedEntity: { type: 'Approval', id: approval._id },
    targetRole: 'manager',
  });

  return { quotation, approval };
};
