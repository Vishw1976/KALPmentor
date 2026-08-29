import { RFQ } from './rfq.model.js';
import { Vendor } from '../vendors/vendor.model.js';
import { canTransitionRFQ } from './rfq.stateMachine.js';
import { ApiError } from '../../utils/ApiError.js';
import { recordActivity } from '../activityLog/activityLog.service.js';
import { createNotification } from '../notification/notification.service.js';
import { sendEmail } from '../../config/mailer.js';

export const createRFQ = async (data, user) => {
  const rfq = await RFQ.create({
    ...data,
    status: 'draft',
    createdByRef: user._id,
  });

  await recordActivity({
    entityType: 'RFQ',
    entityId: rfq._id,
    action: 'RFQ_CREATED',
    performedByRef: user._id,
    metadata: { title: rfq.title },
  });

  return rfq;
};

export const listRFQs = async (queryFilters, currentUser) => {
  const { page = 1, limit = 20, status, search } = queryFilters;
  const filter = {};

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  if (status) {
    filter.status = status;
  }

  // Scoped view based on role
  if (currentUser.role === 'vendor') {
    if (!currentUser.vendorProfileRef) {
      return { rfqs: [], pagination: { page: 1, limit: Number(limit), total: 0, pages: 0 } };
    }
    filter.invitedVendorRefs = currentUser.vendorProfileRef._id || currentUser.vendorProfileRef;
    filter.status = { $in: ['published', 'closed'] };
  } else if (currentUser.role === 'procurement_officer' && queryFilters.ownOnly === 'true') {
    filter.createdByRef = currentUser._id;
  }

  const skip = (page - 1) * limit;
  const [rfqs, total] = await Promise.all([
    RFQ.find(filter)
      .populate('createdByRef', 'name email role')
      .populate('invitedVendorRefs', 'companyName contactPerson email status rating')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    RFQ.countDocuments(filter),
  ]);

  return {
    rfqs,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
};

export const getRFQById = async (rfqId, currentUser) => {
  const rfq = await RFQ.findById(rfqId)
    .populate('createdByRef', 'name email role')
    .populate('invitedVendorRefs', 'companyName contactPerson email status rating');

  if (!rfq) {
    throw ApiError.notFound('RFQ not found');
  }

  if (currentUser.role === 'vendor') {
    const vendorId = (currentUser.vendorProfileRef?._id || currentUser.vendorProfileRef)?.toString();
    const isInvited = rfq.invitedVendorRefs.some(
      (v) => (v._id || v).toString() === vendorId
    );
    if (!isInvited) {
      throw ApiError.forbidden('You are not invited to this RFQ');
    }
  }

  return rfq;
};

export const updateRFQDraft = async (rfqId, updateData, currentUser) => {
  const rfq = await RFQ.findById(rfqId);
  if (!rfq) {
    throw ApiError.notFound('RFQ not found');
  }

  if (rfq.status !== 'draft') {
    throw ApiError.conflict('Only draft RFQs can be edited');
  }

  if (
    currentUser.role !== 'admin' &&
    rfq.createdByRef.toString() !== currentUser._id.toString()
  ) {
    throw ApiError.forbidden('You can only edit RFQs created by you');
  }

  Object.assign(rfq, updateData);
  await rfq.save();

  await recordActivity({
    entityType: 'RFQ',
    entityId: rfq._id,
    action: 'RFQ_UPDATED',
    performedByRef: currentUser._id,
    metadata: updateData,
  });

  return rfq;
};

export const publishRFQ = async (rfqId, { invitedVendorRefs }, currentUser) => {
  const rfq = await RFQ.findById(rfqId);
  if (!rfq) {
    throw ApiError.notFound('RFQ not found');
  }

  canTransitionRFQ(rfq.status, 'published');

  if (invitedVendorRefs && Array.isArray(invitedVendorRefs)) {
    rfq.invitedVendorRefs = invitedVendorRefs;
  }

  if (!rfq.invitedVendorRefs || rfq.invitedVendorRefs.length === 0) {
    throw ApiError.badRequest('At least one vendor must be invited before publishing');
  }

  rfq.status = 'published';
  await rfq.save();

  await recordActivity({
    entityType: 'RFQ',
    entityId: rfq._id,
    action: 'RFQ_PUBLISHED',
    performedByRef: currentUser._id,
    metadata: { invitedVendorsCount: rfq.invitedVendorRefs.length },
  });

  // Notify and email invited vendors
  const vendors = await Vendor.find({ _id: { $in: rfq.invitedVendorRefs } }).populate('userRef');
  for (const vendor of vendors) {
    if (vendor.userRef?._id) {
      await createNotification({
        userRef: vendor.userRef._id,
        type: 'RFQ_INVITATION',
        message: `You have been invited to submit a quotation for RFQ: "${rfq.title}"`,
        relatedEntity: { type: 'RFQ', id: rfq._id },
      });
    }

    if (vendor.email) {
      await sendEmail({
        to: vendor.email,
        subject: `VendorBridge - New RFQ Invitation: ${rfq.title}`,
        text: `Dear ${vendor.contactPerson || vendor.companyName},\n\nYou have been invited to quote for RFQ "${rfq.title}".\nDeadline: ${new Date(rfq.deadline).toLocaleString()}\n\nPlease log in to VendorBridge to submit your quotation.`,
      });
    }
  }

  return rfq;
};

export const closeRFQ = async (rfqId, currentUser) => {
  const rfq = await RFQ.findById(rfqId);
  if (!rfq) {
    throw ApiError.notFound('RFQ not found');
  }

  canTransitionRFQ(rfq.status, 'closed');

  rfq.status = 'closed';
  await rfq.save();

  await recordActivity({
    entityType: 'RFQ',
    entityId: rfq._id,
    action: 'RFQ_CLOSED',
    performedByRef: currentUser._id,
  });

  return rfq;
};
