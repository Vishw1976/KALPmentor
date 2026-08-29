import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import * as quotationService from './quotation.service.js';

export const submitQuotation = asyncHandler(async (req, res) => {
  const quotation = await quotationService.submitQuotation(req.params.id, req.body, req.user);
  return res.status(201).json(ApiResponse.created(quotation, 'Quotation submitted successfully'));
});

export const reviseQuotation = asyncHandler(async (req, res) => {
  const quotation = await quotationService.reviseQuotation(req.params.id, req.body, req.user);
  return res.status(200).json(ApiResponse.success(quotation, 'Quotation revised successfully'));
});

export const getRFQQuotations = asyncHandler(async (req, res) => {
  const result = await quotationService.getQuotationsForRFQ(req.params.id, req.user);
  return res.status(200).json(ApiResponse.success(result, 'Quotations retrieved for comparison'));
});

export const shortlistQuotation = asyncHandler(async (req, res) => {
  const result = await quotationService.shortlistQuotation(req.params.id, req.body, req.user);
  return res.status(200).json(ApiResponse.success(result, 'Quotation shortlisted and sent for approval'));
});
