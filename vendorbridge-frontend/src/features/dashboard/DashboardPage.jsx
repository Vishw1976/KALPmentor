import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../app/store';
import { WorkflowRail } from '../../components/shared/WorkflowRail';
import { StatusPill } from '../../components/shared/StatusPill';
import api from '../../api/axiosClient';
import {
  FileText,
  Building2,
  CheckCircle,
  Clock,
  Plus,
  ArrowRight,
  TrendingUp,
  Shield,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const DashboardPage = () => {
  const { user } = useAuthStore();
  const [kpis, setKpis] = useState(null);
  const [recentRFQs, setRecentRFQs] = useState([]);
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const [rfqRes, kpiRes] = await Promise.all([
          api.get('/rfqs?limit=5'),
          api.get('/reports/spending-summary').catch(() => ({ data: { data: {} } })),
        ]);

        if (rfqRes.data?.data) setRecentRFQs(rfqRes.data.data);
        if (kpiRes.data?.data) setKpis(kpiRes.data.data.kpis);

        if (user?.role === 'manager' || user?.role === 'admin') {
          const appRes = await api.get('/approvals?status=pending&limit=4');
          if (appRes.data?.data) setPendingApprovals(appRes.data.data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  return (
    <div className="space-y-5">
      {/* Top Banner / Breadcrumb Action Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span>Purchase</span>
            <span>/</span>
            <span className="text-slate-800 font-semibold">Overview</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            Procurement Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Logged in as <strong className="text-slate-800">{user?.name}</strong> ({user?.role?.replace('_', ' ')})
          </p>
        </div>

        <div className="flex items-center gap-2">
          {user?.role === 'procurement_officer' && (
            <Link
              to="/rfqs"
              className="px-3.5 py-1.5 rounded-md bg-[#714B67] hover:bg-[#56384E] text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" /> New RFQ
            </Link>
          )}

          {(user?.role === 'manager' || user?.role === 'admin') && (
            <Link
              to="/approvals"
              className="px-3.5 py-1.5 rounded-md bg-[#008784] hover:bg-[#006B68] text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-colors"
            >
              <CheckCircle className="w-4 h-4" /> Approval Queue
            </Link>
          )}
        </div>
      </div>

      {/* Odoo Workflow Stepper */}
      <WorkflowRail currentStepIndex={3} />

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Purchase RFQs
            </span>
            <FileText className="w-4 h-4 text-[#714B67]" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {kpis?.rfqCount || recentRFQs.length || 0}
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">Active in cycle</span>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Quotations
            </span>
            <Building2 className="w-4 h-4 text-[#008784]" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {kpis?.activeQuoteCount || 0}
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">Supplier proposals</span>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Purchase Orders
            </span>
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {kpis?.issuedPOCount || 0}
          </p>
          <span className="text-[11px] text-emerald-700 font-medium mt-1 block">Approved & Committed</span>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Governance & Security
            </span>
            <Shield className="w-4 h-4 text-slate-600" />
          </div>
          <p className="text-xs font-bold text-slate-800 mt-2">
            Strict RBAC Enforced
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">FSM Conflict Guard</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent RFQs Table */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-sm text-slate-900">Recent Purchase RFQs</h2>
              <p className="text-xs text-slate-500">Live requests awaiting vendor quotation</p>
            </div>
            <Link to="/rfqs" className="text-xs text-[#714B67] hover:underline font-semibold flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="odoo-table">
              <thead>
                <tr>
                  <th>Title & Description</th>
                  <th>Items</th>
                  <th>Deadline</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentRFQs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-6 text-slate-400">
                      No active RFQs created yet.
                    </td>
                  </tr>
                ) : (
                  recentRFQs.map((rfq) => (
                    <tr key={rfq._id}>
                      <td className="font-medium text-slate-900">
                        <Link to="/rfqs" className="hover:text-[#714B67] hover:underline">
                          {rfq.title}
                        </Link>
                      </td>
                      <td className="text-slate-600">{rfq.items?.length || 0} items</td>
                      <td className="text-slate-500">
                        {new Date(rfq.deadline).toLocaleDateString()}
                      </td>
                      <td>
                        <StatusPill status={rfq.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Manager Approvals Queue */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
            <h2 className="font-bold text-sm text-slate-900">To Approve</h2>
            <Link to="/approvals" className="text-xs text-[#008784] hover:underline font-semibold flex items-center gap-1">
              Review <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {pendingApprovals.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              No approvals currently pending.
            </p>
          ) : (
            <div className="space-y-2">
              {pendingApprovals.map((app) => (
                <div key={app._id} className="p-2.5 rounded border border-slate-200 bg-slate-50 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800 truncate">{app.rfqRef?.title}</span>
                    <StatusPill status={app.status} />
                  </div>
                  <p className="text-[11px] text-slate-500">By: {app.requestedByRef?.name}</p>
                  <Link
                    to="/approvals"
                    className="block text-center py-1 rounded bg-[#714B67] hover:bg-[#56384E] text-white text-[11px] font-semibold mt-1 transition-colors"
                  >
                    Review Proposal
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
