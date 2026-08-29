import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import * as invoiceService from './invoice.service.js';

export const createInvoice = asyncHandler(async (req, res) => {
  const invoice = await invoiceService.createInvoiceFromPO(req.body, req.user);
  return res.status(201).json(ApiResponse.created(invoice, 'Invoice created successfully'));
});

export const getInvoices = asyncHandler(async (req, res) => {
  const result = await invoiceService.listInvoices(req.query, req.user);
  return res.status(200).json(ApiResponse.success(result.invoices, 'Invoices retrieved', 200, result.pagination));
});

export const getInvoice = asyncHandler(async (req, res) => {
  const invoice = await invoiceService.getInvoiceById(req.params.id, req.user);
  return res.status(200).json(ApiResponse.success(invoice, 'Invoice retrieved'));
});

export const downloadInvoicePDF = asyncHandler(async (req, res) => {
  const { invoice, pdfBuffer } = await invoiceService.getInvoicePDF(req.params.id, req.user);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${invoice.invoiceNumber}.pdf"`);
  return res.send(pdfBuffer);
});

export const sendEmail = asyncHandler(async (req, res) => {
  const result = await invoiceService.sendInvoiceEmail(req.params.id, req.user);
  return res.status(200).json(ApiResponse.success(result, 'Invoice emailed to vendor'));
});

export const updateStatus = asyncHandler(async (req, res) => {
  const invoice = await invoiceService.updateInvoiceStatus(req.params.id, req.body.status, req.user);
  return res.status(200).json(ApiResponse.success(invoice, `Invoice status updated to ${req.body.status}`));
});
