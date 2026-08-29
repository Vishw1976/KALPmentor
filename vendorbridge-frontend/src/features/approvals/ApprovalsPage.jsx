import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../app/store';
import { StatusPill } from '../../components/shared/StatusPill';
import api from '../../api/axiosClient';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';

export const ApprovalsPage = () => {
  const { user } = useAuthStore();
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApproval, setSelectedApproval] = useState(null);
  const [decision, setDecision] = useState('approved');
  const [remarks, setRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchApprovals = async () => {
    setLoading(true);
    try {
      const res = await api.get('/approvals');
      if (res.data?.data) {
        setApprovals(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  const handleDecisionSubmit = async (e) => {
    e.preventDefault();
    if (!selectedApproval) return;
    if (decision === 'rejected' && (!remarks || remarks.trim().length === 0)) {
      setError('Remarks are mandatory when rejecting an approval request');
      return;
    }

    setActionLoading(true);
    setError('');

    try {
      await api.patch(`/approvals/${selectedApproval._id}/decision`, {
        decision,
        remarks,
      });
      setSelectedApproval(null);
      setRemarks('');
      await fetchApprovals();
    } catch (err) {
      setError(err.response?.data?.message || 'Decision processing failed');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-slate-800">
            Manager Approvals (To Approve)
          </h1>
          <p className="text-xs text-slate-500">
            Formal managerial authorization before Purchase Order creation and financial commitments.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400 text-xs">Loading approvals queue...</div>
      ) : approvals.length === 0 ? (
        <div className="bg-white p-12 rounded-lg border border-slate-200 text-center text-slate-400 text-xs">
          No approval requests found in the queue.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {approvals.map((app) => (
            <div
              key={app._id}
              className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{app.rfqRef?.title}</h3>
                    <span className="text-xs text-slate-500">
                      Officer: {app.requestedByRef?.name} ({app.requestedByRef?.email})
                    </span>
                  </div>
                  <StatusPill status={app.status} />
                </div>

                <div className="p-3 rounded bg-slate-50 border border-slate-200 my-2 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">
                      {app.quotationRef?.vendorRef?.companyName || 'Supplier'}
                    </span>
                    <span className="text-emerald-800 font-bold font-mono text-sm">
                      ${Number(app.quotationRef?.totalAmount || 0).toFixed(2)}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Justification: {app.justification || 'Evaluated as lowest compliant bid'}
                  </p>
                  {app.remarks && (
                    <p className="text-[11px] text-slate-700 font-medium">
                      Remarks: {app.remarks}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-4 text-[11px] text-slate-500">
                  <span>Requested: {new Date(app.createdAt).toLocaleDateString()}</span>
                  {app.decidedAt && (
                    <span>Decided: {new Date(app.decidedAt).toLocaleDateString()}</span>
                  )}
                </div>
              </div>

              {app.status === 'pending' && (user?.role === 'manager' || user?.role === 'admin') && (
                <div className="pt-2.5 border-t border-slate-200 flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedApproval(app);
                      setDecision('approved');
                      setError('');
                    }}
                    className="flex-1 py-1.5 rounded bg-[#008784] hover:bg-[#006B68] text-white text-xs font-semibold shadow-sm flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Issue PO
                  </button>

                  <button
                    onClick={() => {
                      setSelectedApproval(app);
                      setDecision('rejected');
                      setError('');
                    }}
                    className="flex-1 py-1.5 rounded bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Refuse / Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Decision Modal */}
      {selectedApproval && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-lg p-5 border border-slate-300 shadow-xl space-y-3.5 text-slate-800">
            <h3 className="font-bold text-sm text-slate-900">
              {decision === 'approved' ? 'Confirm Approval & Generate Purchase Order' : 'Reject Procurement Proposal'}
            </h3>
            <p className="text-xs text-slate-600">
              {decision === 'approved'
                ? 'Approving will auto-generate an immutable sequential Purchase Order and notify the supplier.'
                : 'Rejecting returns this RFQ to the evaluation pool so another bid may be selected.'}
            </p>

            {error && (
              <div className="p-2.5 rounded bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleDecisionSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Manager Remarks {decision === 'rejected' ? '(Mandatory)' : '(Optional)'}
                </label>
                <textarea
                  rows={3}
                  required={decision === 'rejected'}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder={
                    decision === 'rejected'
                      ? 'State the reason for rejection...'
                      : 'Add any delivery instructions or comments...'
                  }
                  className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#714B67]"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedApproval(null)}
                  className="flex-1 py-1.5 rounded bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className={`flex-1 py-1.5 rounded text-white text-xs font-semibold shadow-sm transition-colors ${
                    decision === 'approved'
                      ? 'bg-[#008784] hover:bg-[#006B68]'
                      : 'bg-rose-700 hover:bg-rose-800'
                  }`}
                >
                  {actionLoading ? 'Processing...' : `Confirm ${decision === 'approved' ? 'Approval' : 'Rejection'}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
