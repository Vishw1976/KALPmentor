import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import * as vendorsService from './vendors.service.js';

export const getVendors = asyncHandler(async (req, res) => {
  const result = await vendorsService.listVendors(req.query);
  return res.status(200).json(ApiResponse.success(result.vendors, 'Vendors retrieved', 200, result.pagination));
});

export const getVendor = asyncHandler(async (req, res) => {
  const vendor = await vendorsService.getVendorById(req.params.id, req.user);
  return res.status(200).json(ApiResponse.success(vendor, 'Vendor profile retrieved'));
});

export const updateVendor = asyncHandler(async (req, res) => {
  const vendor = await vendorsService.updateVendorProfile(req.params.id, req.body, req.user);
  return res.status(200).json(ApiResponse.success(vendor, 'Vendor profile updated'));
});

export const updateStatus = asyncHandler(async (req, res) => {
  const vendor = await vendorsService.updateVendorStatus(req.params.id, req.body.status, req.user);
  return res.status(200).json(ApiResponse.success(vendor, `Vendor status updated to ${req.body.status}`));
});
