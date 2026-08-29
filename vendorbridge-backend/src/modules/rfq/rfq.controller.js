import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import * as rfqService from './rfq.service.js';

export const createRFQ = asyncHandler(async (req, res) => {
  const rfq = await rfqService.createRFQ(req.body, req.user);
  return res.status(201).json(ApiResponse.created(rfq, 'RFQ created successfully as draft'));
});

export const getRFQs = asyncHandler(async (req, res) => {
  const result = await rfqService.listRFQs(req.query, req.user);
  return res.status(200).json(ApiResponse.success(result.rfqs, 'RFQs retrieved', 200, result.pagination));
});

export const getRFQ = asyncHandler(async (req, res) => {
  const rfq = await rfqService.getRFQById(req.params.id, req.user);
  return res.status(200).json(ApiResponse.success(rfq, 'RFQ retrieved'));
});

export const updateRFQ = asyncHandler(async (req, res) => {
  const rfq = await rfqService.updateRFQDraft(req.params.id, req.body, req.user);
  return res.status(200).json(ApiResponse.success(rfq, 'RFQ draft updated'));
});

export const publishRFQ = asyncHandler(async (req, res) => {
  const rfq = await rfqService.publishRFQ(req.params.id, req.body, req.user);
  return res.status(200).json(ApiResponse.success(rfq, 'RFQ published and invitations dispatched'));
});

export const closeRFQ = asyncHandler(async (req, res) => {
  const rfq = await rfqService.closeRFQ(req.params.id, req.user);
  return res.status(200).json(ApiResponse.success(rfq, 'RFQ closed successfully'));
});
