import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { LoginPage } from '../features/auth/LoginPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { RFQListPage } from '../features/rfq/RFQListPage';
import { ApprovalsPage } from '../features/approvals/ApprovalsPage';
import { PurchaseOrdersPage } from '../features/purchaseOrders/PurchaseOrdersPage';
import { InvoicesPage } from '../features/invoices/InvoicesPage';
import { VendorsPage } from '../features/vendors/VendorsPage';
import { UsersPage } from '../features/users/UsersPage';
import { ReportsPage } from '../features/reports/ReportsPage';
import { ActivityLogsPage } from '../features/activityLog/ActivityLogsPage';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: <DashboardLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'rfqs', element: <RFQListPage /> },
      { path: 'approvals', element: <ApprovalsPage /> },
      { path: 'purchase-orders', element: <PurchaseOrdersPage /> },
      { path: 'invoices', element: <InvoicesPage /> },
      { path: 'vendors', element: <VendorsPage /> },
      { path: 'users', element: <UsersPage /> },
      { path: 'reports', element: <ReportsPage /> },
      { path: 'activity-logs', element: <ActivityLogsPage /> },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
]);
