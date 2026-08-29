import { Vendor } from './vendor.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { recordActivity } from '../activityLog/activityLog.service.js';
import { createNotification } from '../notification/notification.service.js';

export const listVendors = async ({ page = 1, limit = 20, search, status, category }) => {
  const query = {};

  if (search) {
    query.$or = [
      { companyName: { $regex: search, $options: 'i' } },
      { contactPerson: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { gstNumber: { $regex: search, $options: 'i' } },
    ];
  }

  if (status) {
    query.status = status;
  }

  if (category) {
    query.category = { $in: Array.isArray(category) ? category : [category] };
  }

  const skip = (page - 1) * limit;
  const [vendors, total] = await Promise.all([
    Vendor.find(query)
      .populate('userRef', 'name email role isActive')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Vendor.countDocuments(query),
  ]);

  return {
    vendors,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
};

export const getVendorById = async (vendorId, currentUser) => {
  const vendor = await Vendor.findById(vendorId).populate('userRef', 'name email role isActive');
  if (!vendor) {
    throw ApiError.notFound('Vendor not found');
  }

  // Authorization check: only admin, procurement_officer, or the vendor itself
  if (
    currentUser.role === 'vendor' &&
    currentUser.vendorProfileRef?.toString() !== vendor._id.toString() &&
    currentUser._id.toString() !== vendor.userRef?._id?.toString()
  ) {
    throw ApiError.forbidden('You are not authorized to view this vendor profile');
  }

  return vendor;
};

export const updateVendorProfile = async (vendorId, updateData, currentUser) => {
  const vendor = await Vendor.findById(vendorId);
  if (!vendor) {
    throw ApiError.notFound('Vendor not found');
  }

  if (
    currentUser.role !== 'admin' &&
    currentUser.vendorProfileRef?.toString() !== vendor._id.toString() &&
    currentUser._id.toString() !== vendor.userRef.toString()
  ) {
    throw ApiError.forbidden('You are not authorized to edit this vendor profile');
  }

  Object.assign(vendor, updateData);
  await vendor.save();

  await recordActivity({
    entityType: 'Vendor',
    entityId: vendor._id,
    action: 'VENDOR_PROFILE_UPDATED',
    performedByRef: currentUser._id,
    metadata: updateData,
  });

  return vendor;
};

export const updateVendorStatus = async (vendorId, status, adminUser) => {
  const vendor = await Vendor.findById(vendorId);
  if (!vendor) {
    throw ApiError.notFound('Vendor not found');
  }

  const previousStatus = vendor.status;
  vendor.status = status;
  await vendor.save();

  await recordActivity({
    entityType: 'Vendor',
    entityId: vendor._id,
    action: `VENDOR_STATUS_${status.toUpperCase()}`,
    performedByRef: adminUser._id,
    metadata: { previousStatus, newStatus: status },
  });

  await createNotification({
    userRef: vendor.userRef,
    type: 'VENDOR_STATUS_CHANGE',
    message: `Your vendor account status has been updated to '${status}'.`,
    relatedEntity: { type: 'Vendor', id: vendor._id },
  });

  return vendor;
};
