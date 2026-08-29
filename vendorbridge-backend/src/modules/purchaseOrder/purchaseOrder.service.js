import { PurchaseOrder } from './purchaseOrder.model.js';
import { canTransitionPO } from './po.stateMachine.js';
import { generatePOPDFBuffer } from './po.pdf.js';
import { ApiError } from '../../utils/ApiError.js';
import { recordActivity } from '../activityLog/activityLog.service.js';
import { createNotification } from '../notification/notification.service.js';

export const listPurchaseOrders = async (queryFilters, currentUser) => {
  const { page = 1, limit = 20, status, search } = queryFilters;
  const filter = {};

  if (status) {
    filter.status = status;
  }

  if (search) {
    filter.poNumber = { $regex: search, $options: 'i' };
  }

  if (currentUser.role === 'vendor') {
    const vendorId = currentUser.vendorProfileRef?._id || currentUser.vendorProfileRef;
    filter.vendorRef = vendorId;
  }

  const skip = (page - 1) * limit;
  const [pos, total] = await Promise.all([
    PurchaseOrder.find(filter)
      .populate('rfqRef', 'title deadline')
      .populate('vendorRef', 'companyName gstNumber contactPerson phone email')
      .populate('issuedByRef', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    PurchaseOrder.countDocuments(filter),
  ]);

  return {
    purchaseOrders: pos,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
};

export const getPOById = async (poId, currentUser) => {
  const po = await PurchaseOrder.findById(poId)
    .populate('rfqRef')
    .populate('quotationRef')
    .populate('vendorRef')
    .populate('issuedByRef', 'name email');

  if (!po) {
    throw ApiError.notFound('Purchase Order not found');
  }

  if (currentUser.role === 'vendor') {
    const vendorId = (currentUser.vendorProfileRef?._id || currentUser.vendorProfileRef)?.toString();
    if (po.vendorRef?._id?.toString() !== vendorId) {
      throw ApiError.forbidden('You are not authorized to view this Purchase Order');
    }
  }

  return po;
};

export const getPOPDF = async (poId, currentUser) => {
  const po = await getPOById(poId, currentUser);
  const pdfBuffer = await generatePOPDFBuffer(po);
  return { po, pdfBuffer };
};

export const updatePOStatus = async (poId, newStatus, currentUser) => {
  const po = await PurchaseOrder.findById(poId).populate('vendorRef');
  if (!po) {
    throw ApiError.notFound('Purchase Order not found');
  }

  // Vendors can only acknowledge
  if (currentUser.role === 'vendor') {
    const vendorId = (currentUser.vendorProfileRef?._id || currentUser.vendorProfileRef)?.toString();
    if (po.vendorRef?._id?.toString() !== vendorId) {
      throw ApiError.forbidden('You can only update your own Purchase Order');
    }
    if (newStatus !== 'acknowledged') {
      throw ApiError.forbidden('Vendors can only acknowledge Purchase Orders');
    }
  }

  canTransitionPO(po.status, newStatus);

  const previousStatus = po.status;
  po.status = newStatus;
  await po.save();

  await recordActivity({
    entityType: 'PurchaseOrder',
    entityId: po._id,
    action: `PO_STATUS_${newStatus.toUpperCase()}`,
    performedByRef: currentUser._id,
    metadata: { previousStatus, newStatus },
  });

  // Notify parties
  if (po.vendorRef?.userRef) {
    await createNotification({
      userRef: po.vendorRef.userRef,
      type: 'PO_ISSUED',
      message: `Purchase Order ${po.poNumber} status changed to ${newStatus}`,
      relatedEntity: { type: 'PurchaseOrder', id: po._id },
    });
  }

  return po;
};
