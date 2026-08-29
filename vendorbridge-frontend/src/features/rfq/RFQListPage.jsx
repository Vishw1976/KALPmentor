import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../app/store';
import { StatusPill } from '../../components/shared/StatusPill';
import { CreateRFQModal } from './CreateRFQModal';
import { QuotationSubmissionModal } from '../quotations/QuotationSubmissionModal';
import { ComparisonModal } from '../quotations/ComparisonModal';
import api from '../../api/axiosClient';
import {
  Plus,
  Search,
  Clock,
  Send,
  BarChart2,
  FileText,
} from 'lucide-react';

export const RFQListPage = () => {
  const { user } = useAuthStore();
  const [rfqs, setRfqs] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [activeQuoteRFQ, setActiveQuoteRFQ] = useState(null);
  const [activeCompareRFQId, setActiveCompareRFQId] = useState(null);

  const fetchRFQs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/rfqs', { params });
      if (res.data?.data) {
        setRfqs(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRFQs();
  }, [search, statusFilter]);

  const handlePublish = async (rfqId) => {
    try {
      await api.post(`/rfqs/${rfqId}/publish`, {});
      await fetchRFQs();
    } catch (e) {
      alert(e.response?.data?.message || 'Publishing failed');
    }
  };

  return (
    <div className="space-y-4">
      {/* Action Ribbon / Control Bar */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {(user?.role === 'procurement_officer' || user?.role === 'admin') && (
            <button
              onClick={() => setIsCreateOpen(true)}
              className="px-3.5 py-1.5 rounded bg-[#714B67] hover:bg-[#56384E] text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" /> New RFQ
            </button>
          )}
          <h1 className="text-base font-bold text-slate-800">
            Requests for Quotation
          </h1>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search RFQs..."
              className="w-full bg-white border border-slate-300 rounded pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#714B67]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-slate-300 text-xs rounded px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-[#714B67]"
          >
            <option value="">Status: All</option>
            <option value="draft">Draft</option>
            <option value="published">RFQ Sent</option>
            <option value="closed">Closed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Main Odoo Data Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">Loading RFQs...</div>
        ) : rfqs.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            No Requests for Quotation found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="odoo-table">
              <thead>
                <tr>
                  <th>Reference / Title</th>
                  <th>Products / Items</th>
                  <th>Buyer</th>
                  <th>Order Deadline</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rfqs.map((rfq) => {
                  const isExpired = new Date() > new Date(rfq.deadline);

                  return (
                    <tr key={rfq._id}>
                      <td className="font-semibold text-slate-900">
                        <div>
                          <span>{rfq.title}</span>
                          {rfq.description && (
                            <p className="text-[11px] text-slate-500 font-normal truncate max-w-xs">
                              {rfq.description}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="text-slate-600">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {rfq.items?.slice(0, 2).map((it, idx) => (
                            <span
                              key={idx}
                              className="text-[10.5px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-700"
                            >
                              {it.name} (x{it.quantity})
                            </span>
                          ))}
                          {rfq.items?.length > 2 && (
                            <span className="text-[10px] text-slate-400">+{rfq.items.length - 2}</span>
                          )}
                        </div>
                      </td>

                      <td className="text-slate-600">
                        {rfq.createdByRef?.name || 'Procurement'}
                      </td>

                      <td className="text-slate-600 text-xs">
                        <span className={isExpired ? 'text-rose-600 font-semibold' : ''}>
                          {new Date(rfq.deadline).toLocaleDateString()}
                        </span>
                      </td>

                      <td>
                        <StatusPill status={rfq.status} />
                      </td>

                      <td className="text-right space-x-1.5">
                        {/* Vendor Submit Action */}
                        {user?.role === 'vendor' && rfq.status === 'published' && !isExpired && (
                          <button
                            onClick={() => setActiveQuoteRFQ(rfq)}
                            className="px-2.5 py-1 rounded bg-[#008784] hover:bg-[#006B68] text-white text-xs font-semibold transition-colors"
                          >
                            Submit / Edit Bid
                          </button>
                        )}

                        {/* Officer Actions */}
                        {(user?.role === 'procurement_officer' || user?.role === 'admin') && (
                          <>
                            {rfq.status === 'draft' && (
                              <button
                                onClick={() => handlePublish(rfq._id)}
                                className="px-2.5 py-1 rounded bg-[#714B67] hover:bg-[#56384E] text-white text-xs font-semibold transition-colors"
                              >
                                Send by Email
                              </button>
                            )}

                            {(rfq.status === 'published' || rfq.status === 'closed') && (
                              <button
                                onClick={() => setActiveCompareRFQId(rfq._id)}
                                className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-semibold transition-colors"
                              >
                                Compare Bids
                              </button>
                            )}
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      <CreateRFQModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={fetchRFQs}
      />

      <QuotationSubmissionModal
        isOpen={!!activeQuoteRFQ}
        onClose={() => setActiveQuoteRFQ(null)}
        rfq={activeQuoteRFQ}
        onSubmitted={fetchRFQs}
      />

      <ComparisonModal
        isOpen={!!activeCompareRFQId}
        onClose={() => setActiveCompareRFQId(null)}
        rfqId={activeCompareRFQId}
        onShortlisted={fetchRFQs}
      />
    </div>
  );
};
