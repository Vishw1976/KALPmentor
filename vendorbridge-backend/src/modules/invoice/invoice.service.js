import { Invoice } from './invoice.model.js';
import { PurchaseOrder } from '../purchaseOrder/purchaseOrder.model.js';
import { canTransitionInvoice } from './invoice.stateMachine.js';
import { generateSequenceNumber } from '../../utils/generateSequenceNumber.js';
import { generateInvoicePDFBuffer } from './invoice.pdf.js';
import { sendEmail } from '../../config/mailer.js';
import { ApiError } from '../../utils/ApiError.js';
import { recordActivity } from '../activityLog/activityLog.service.js';
import { createNotification } from '../notification/notification.service.js';

export const createInvoiceFromPO = async ({ poRef, taxRate = 18 }, currentUser) => {
  const po = await PurchaseOrder.findById(poRef).populate('vendorRef');
  if (!po) {
    throw ApiError.notFound('Purchase Order not found');
  }

  if (po.status === 'cancelled') {
    throw ApiError.conflict('Cannot generate invoice for a cancelled Purchase Order');
  }

  const existingInvoice = await Invoice.findOne({ poRef: po._id });
  if (existingInvoice) {
    throw ApiError.conflict(`An invoice (${existingInvoice.invoiceNumber}) already exists for this PO`);
  }

  const subtotal = po.totalAmount;
  const computedTaxRate = Number(taxRate);
  const taxAmount = Number(((subtotal * computedTaxRate) / 100).toFixed(2));
  const grandTotal = Number((subtotal + taxAmount).toFixed(2));

  const invoiceNumber = await generateSequenceNumber('INV');

  const invoice = await Invoice.create({
    invoiceNumber,
    poRef: po._id,
    vendorRef: po.vendorRef._id,
    items: po.items.map((it) => ({
      itemName: it.itemName,
      unitPrice: it.unitPrice,
      quantity: it.quantity,
      lineTotal: it.lineTotal,
    })),
    subtotal,
    taxRate: computedTaxRate,
    taxAmount,
    grandTotal,
    status: 'generated',
  });

  await recordActivity({
    entityType: 'Invoice',
    entityId: invoice._id,
    action: 'INVOICE_GENERATED',
    performedByRef: currentUser._id,
    metadata: { invoiceNumber, grandTotal, poNumber: po.poNumber },
  });

  // Notify Vendor
  if (po.vendorRef?.userRef) {
    await createNotification({
      userRef: po.vendorRef.userRef,
      type: 'INVOICE_GENERATED',
      message: `Invoice ${invoiceNumber} generated for PO ${po.poNumber}`,
      relatedEntity: { type: 'Invoice', id: invoice._id },
    });
  }

  return invoice;
};

export const listInvoices = async (queryFilters, currentUser) => {
  const { page = 1, limit = 20, status, search } = queryFilters;
  const filter = {};

  if (status) {
    filter.status = status;
  }

  if (search) {
    filter.invoiceNumber = { $regex: search, $options: 'i' };
  }

  if (currentUser.role === 'vendor') {
    const vendorId = currentUser.vendorProfileRef?._id || currentUser.vendorProfileRef;
    filter.vendorRef = vendorId;
  }

  const skip = (page - 1) * limit;
  const [invoices, total] = await Promise.all([
    Invoice.find(filter)
      .populate('poRef', 'poNumber totalAmount status createdAt')
      .populate('vendorRef', 'companyName gstNumber contactPerson phone email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Invoice.countDocuments(filter),
  ]);

  return {
    invoices,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
};

export const getInvoiceById = async (invoiceId, currentUser) => {
  const invoice = await Invoice.findById(invoiceId)
    .populate('poRef')
    .populate('vendorRef');

  if (!invoice) {
    throw ApiError.notFound('Invoice not found');
  }

  if (currentUser.role === 'vendor') {
    const vendorId = (currentUser.vendorProfileRef?._id || currentUser.vendorProfileRef)?.toString();
    if (invoice.vendorRef?._id?.toString() !== vendorId) {
      throw ApiError.forbidden('You are not authorized to view this invoice');
    }
  }

  return invoice;
};

export const getInvoicePDF = async (invoiceId, currentUser) => {
  const invoice = await getInvoiceById(invoiceId, currentUser);
  const pdfBuffer = await generateInvoicePDFBuffer(invoice);
  return { invoice, pdfBuffer };
};

export const sendInvoiceEmail = async (invoiceId, currentUser) => {
  const invoice = await getInvoiceById(invoiceId, currentUser);
  const { pdfBuffer } = await getInvoicePDF(invoiceId, currentUser);

  const emailResult = await sendEmail({
    to: invoice.vendorRef.email,
    subject: `VendorBridge - Invoice ${invoice.invoiceNumber}`,
    text: `Dear ${invoice.vendorRef.contactPerson || invoice.vendorRef.companyName},\n\nPlease find attached the official invoice ${invoice.invoiceNumber} for Purchase Order ${invoice.poRef?.poNumber}.\nGrand Total: $${invoice.grandTotal.toFixed(2)}\n\nThank you.`,
    attachments: [
      {
        filename: `${invoice.invoiceNumber}.pdf`,
        content: pdfBuffer,
      },
    ],
  });

  if (invoice.status === 'generated') {
    invoice.status = 'sent';
  }
  invoice.sentAt = new Date();
  await invoice.save();

  await recordActivity({
    entityType: 'Invoice',
    entityId: invoice._id,
    action: 'INVOICE_SENT_EMAIL',
    performedByRef: currentUser._id,
    metadata: { sentTo: invoice.vendorRef.email, emailResult },
  });

  return { invoice, emailSent: emailResult.success };
};

export const updateInvoiceStatus = async (invoiceId, newStatus, currentUser) => {
  const invoice = await Invoice.findById(invoiceId).populate('vendorRef');
  if (!invoice) {
    throw ApiError.notFound('Invoice not found');
  }

  canTransitionInvoice(invoice.status, newStatus);

  const previousStatus = invoice.status;
  invoice.status = newStatus;
  if (newStatus === 'paid') {
    invoice.paidAt = new Date();
  }
  await invoice.save();

  await recordActivity({
    entityType: 'Invoice',
    entityId: invoice._id,
    action: `INVOICE_STATUS_${newStatus.toUpperCase()}`,
    performedByRef: currentUser._id,
    metadata: { previousStatus, newStatus },
  });

  // Notify Vendor
  if (invoice.vendorRef?.userRef) {
    await createNotification({
      userRef: invoice.vendorRef.userRef,
      type: newStatus === 'paid' ? 'INVOICE_PAID' : 'INVOICE_SENT',
      message: `Invoice ${invoice.invoiceNumber} status has been updated to '${newStatus}'`,
      relatedEntity: { type: 'Invoice', id: invoice._id },
    });
  }

  return invoice;
};
