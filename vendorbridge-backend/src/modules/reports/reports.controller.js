import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import * as reportsService from './reports.service.js';

export const getVendorPerformance = asyncHandler(async (req, res) => {
  const data = await reportsService.getVendorPerformanceReport();
  return res.status(200).json(ApiResponse.success(data, 'Vendor performance analytics retrieved'));
});

export const getSpendingSummary = asyncHandler(async (req, res) => {
  const data = await reportsService.getSpendingSummaryReport(req.query);
  return res.status(200).json(ApiResponse.success(data, 'Spending summary analytics retrieved'));
});

export const exportReport = asyncHandler(async (req, res) => {
  const type = req.query.type || 'vendor-performance';
  const csvContent = await reportsService.exportReportCSV(type);

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${type}-report.csv"`);
  return res.send(csvContent);
});
