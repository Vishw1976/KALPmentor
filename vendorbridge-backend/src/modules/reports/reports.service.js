import { Vendor } from '../vendors/vendor.model.js';
import { PurchaseOrder } from '../purchaseOrder/purchaseOrder.model.js';
import { RFQ } from '../rfq/rfq.model.js';
import { Quotation } from '../quotation/quotation.model.js';

export const getVendorPerformanceReport = async () => {
  // Aggregate vendor performance: awarded PO count, total amount awarded, average quote
  const stats = await Vendor.aggregate([
    {
      $lookup: {
        from: 'purchaseorders',
        localField: '_id',
        foreignField: 'vendorRef',
        as: 'purchaseOrders',
      },
    },
    {
      $lookup: {
        from: 'quotations',
        localField: '_id',
        foreignField: 'vendorRef',
        as: 'quotations',
      },
    },
    {
      $project: {
        companyName: 1,
        gstNumber: 1,
        category: 1,
        status: 1,
        rating: 1,
        contactPerson: 1,
        email: 1,
        totalQuotationsSubmitted: { $size: '$quotations' },
        totalPOsAwarded: { $size: '$purchaseOrders' },
        totalAwardedSpend: {
          $sum: '$purchaseOrders.totalAmount',
        },
        avgQuotedAmount: {
          $avg: '$quotations.totalAmount',
        },
      },
    },
    { $sort: { totalAwardedSpend: -1 } },
  ]);

  return stats;
};

export const getSpendingSummaryReport = async (filters = {}) => {
  // 1. Monthly spending trends
  const monthlySpend = await PurchaseOrder.aggregate([
    { $match: { status: { $ne: 'cancelled' } } },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        totalSpend: { $sum: '$totalAmount' },
        poCount: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // 2. Status distribution
  const statusDistribution = await PurchaseOrder.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalValue: { $sum: '$totalAmount' },
      },
    },
  ]);

  // 3. Procurement Pipeline Overview Metrics
  const [rfqCount, activeQuoteCount, pendingApprovalsCount] = await Promise.all([
    RFQ.countDocuments(),
    Quotation.countDocuments(),
    PurchaseOrder.countDocuments({ status: 'issued' }),
  ]);

  return {
    monthlySpend,
    statusDistribution,
    kpis: {
      rfqCount,
      activeQuoteCount,
      issuedPOCount: pendingApprovalsCount,
    },
  };
};

export const exportReportCSV = async (type = 'vendor-performance') => {
  if (type === 'spending') {
    const pos = await PurchaseOrder.find()
      .populate('vendorRef', 'companyName')
      .sort({ createdAt: -1 });

    const headers = 'PO Number,Vendor,Total Amount,Status,Created At\n';
    const rows = pos
      .map(
        (po) =>
          `"${po.poNumber}","${po.vendorRef?.companyName || 'N/A'}",${po.totalAmount},"${po.status}","${new Date(po.createdAt).toISOString()}"`
      )
      .join('\n');

    return headers + rows;
  }

  // Default: vendor-performance
  const data = await getVendorPerformanceReport();
  const headers = 'Company Name,Category,Status,Rating,Quotes Submitted,POs Awarded,Total Awarded ($),Avg Quote ($)\n';
  const rows = data
    .map(
      (v) =>
        `"${v.companyName}","${(v.category || []).join('; ')}","${v.status}",${v.rating || 5},${v.totalQuotationsSubmitted || 0},${v.totalPOsAwarded || 0},${(v.totalAwardedSpend || 0).toFixed(2)},${(v.avgQuotedAmount || 0).toFixed(2)}`
    )
    .join('\n');

  return headers + rows;
};
