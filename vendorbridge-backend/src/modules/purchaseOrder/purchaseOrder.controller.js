import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import * as poService from './purchaseOrder.service.js';

export const getPOs = asyncHandler(async (req, res) => {
  const result = await poService.listPurchaseOrders(req.query, req.user);
  return res.status(200).json(ApiResponse.success(result.purchaseOrders, 'Purchase orders retrieved', 200, result.pagination));
});

export const getPO = asyncHandler(async (req, res) => {
  const po = await poService.getPOById(req.params.id, req.user);
  return res.status(200).json(ApiResponse.success(po, 'Purchase order retrieved'));
});

export const downloadPOPDF = asyncHandler(async (req, res) => {
  const { po, pdfBuffer } = await poService.getPOPDF(req.params.id, req.user);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${po.poNumber}.pdf"`);
  return res.send(pdfBuffer);
});

export const updateStatus = asyncHandler(async (req, res) => {
  const po = await poService.updatePOStatus(req.params.id, req.body.status, req.user);
  return res.status(200).json(ApiResponse.success(po, `Purchase order status updated to ${req.body.status}`));
});
