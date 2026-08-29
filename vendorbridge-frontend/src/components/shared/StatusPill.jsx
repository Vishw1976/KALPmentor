import React from 'react';

const STATUS_CONFIGS = {
  // Green / Done states
  approved: { bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-300', label: 'Approved' },
  completed: { bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-300', label: 'Completed' },
  paid: { bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-300', label: 'Paid' },
  published: { bg: 'bg-teal-100', text: 'text-teal-800', border: 'border-teal-300', label: 'RFQ Sent' },

  // Amber / Pending / In-progress states
  pending: { bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-300', label: 'To Approve' },
  submitted: { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-300', label: 'Bid Received' },
  revised: { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-300', label: 'Revised' },
  shortlisted: { bg: 'bg-indigo-100', text: 'text-indigo-800', border: 'border-indigo-300', label: 'Shortlisted' },
  draft: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300', label: 'Draft' },
  issued: { bg: 'bg-sky-100', text: 'text-sky-800', border: 'border-sky-300', label: 'PO Issued' },
  acknowledged: { bg: 'bg-teal-100', text: 'text-teal-800', border: 'border-teal-300', label: 'Acknowledged' },
  generated: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300', label: 'Draft Invoice' },
  sent: { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-300', label: 'Sent' },

  // Red / Cancelled states
  rejected: { bg: 'bg-rose-100', text: 'text-rose-800', border: 'border-rose-300', label: 'Rejected' },
  cancelled: { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-300', label: 'Cancelled' },
  suspended: { bg: 'bg-rose-100', text: 'text-rose-800', border: 'border-rose-300', label: 'Suspended' },
  closed: { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-300', label: 'Closed' },
};

export const StatusPill = ({ status }) => {
  const normalized = (status || 'draft').toLowerCase();
  const config = STATUS_CONFIGS[normalized] || {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-300',
    label: status || 'Unknown',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold border ${config.bg} ${config.text} ${config.border}`}
    >
      {config.label}
    </span>
  );
};
