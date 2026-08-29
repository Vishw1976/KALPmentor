import React from 'react';
import { Check } from 'lucide-react';

const PIPELINE_STEPS = [
  { key: 'rfq_created', label: 'RFQ Draft' },
  { key: 'rfq_published', label: 'RFQ Sent' },
  { key: 'quote_submitted', label: 'Bid Received' },
  { key: 'quote_compared', label: 'Compared' },
  { key: 'approval_pending', label: 'To Approve' },
  { key: 'approval_approved', label: 'Approved' },
  { key: 'po_issued', label: 'Purchase Order' },
  { key: 'invoice_generated', label: 'Invoiced' },
  { key: 'paid', label: 'Done' },
];

export const WorkflowRail = ({ currentStepIndex = 0 }) => {
  return (
    <div className="w-full bg-white border border-slate-200 rounded-lg p-2.5 shadow-sm my-3">
      <div className="flex items-center justify-between overflow-x-auto pb-1 scrollbar-none gap-1">
        {PIPELINE_STEPS.map((step, idx) => {
          const isCompleted = idx < currentStepIndex;
          const isCurrent = idx === currentStepIndex;

          return (
            <div key={step.key} className="flex items-center flex-1 min-w-[90px] last:flex-none">
              <div
                className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold w-full transition-colors ${
                  isCurrent
                    ? 'bg-[#714B67] text-white shadow-sm'
                    : isCompleted
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-slate-50 text-slate-400 border border-slate-200'
                }`}
              >
                {isCompleted ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5]" />
                ) : (
                  <span className="text-[10px] opacity-75">{idx + 1}.</span>
                )}
                <span className="truncate">{step.label}</span>
              </div>

              {idx < PIPELINE_STEPS.length - 1 && (
                <div className="w-2 h-0.5 bg-slate-200 mx-1 shrink-0" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
