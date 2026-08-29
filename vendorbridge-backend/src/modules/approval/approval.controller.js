import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import * as approvalService from './approval.service.js';

export const getApprovals = asyncHandler(async (req, res) => {
  const result = await approvalService.listApprovals(req.query, req.user);
  return res.status(200).json(ApiResponse.success(result.approvals, 'Approvals retrieved', 200, result.pagination));
});

export const makeDecision = asyncHandler(async (req, res) => {
  const result = await approvalService.processApprovalDecision(req.params.id, req.body, req.user);
  return res.status(200).json(
    ApiResponse.success(
      result,
      `Approval request marked as ${req.body.decision}${result.purchaseOrder ? ' and PO created' : ''}`
    )
  );
});
