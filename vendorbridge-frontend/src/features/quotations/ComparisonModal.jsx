import React, { useState, useEffect } from 'react';
import api from '../../api/axiosClient';
import { StatusPill } from '../../components/shared/StatusPill';
import { X, Trophy, Star, CheckCircle, Clock } from 'lucide-react';

export const ComparisonModal = ({ isOpen, onClose, rfqId, onShortlisted }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [shortlisting, setShortlisting] = useState(null);
  const [error, setError] = useState('');

  const fetchComparison = async () => {
    if (!rfqId) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/rfqs/${rfqId}/quotations`);
      if (res.data?.data) {
        setData(res.data.data);
      }
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load quotations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchComparison();
    }
  }, [isOpen, rfqId]);

  if (!isOpen) return null;

  const handleShortlist = async (quoteId) => {
    setShortlisting(quoteId);
    setError('');
    try {
      await api.post(`/quotations/${quoteId}/shortlist`, {
        justification: 'Evaluated as most competitive bid',
      });
      await fetchComparison();
      if (onShortlisted) onShortlisted();
    } catch (err) {
      setError(err.response?.data?.message || 'Shortlisting failed');
    } finally {
      setShortlisting(null);
    }
  };

  const quotations = data?.quotations || [];
  const rfq = data?.rfq;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white w-full max-w-4xl rounded-lg p-6 border border-slate-300 shadow-xl space-y-4 my-8 text-slate-800">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="font-bold text-base text-slate-900">Quotation Comparison Matrix</h2>
            <p className="text-xs text-slate-500">
              RFQ: {rfq?.title} • {quotations.length} Proposals Submitted
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-2.5 rounded bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}

        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">Evaluating proposals...</div>
        ) : quotations.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            No supplier quotations submitted yet for this RFQ.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {quotations.map((quote) => (
                <div
                  key={quote._id}
                  className={`p-4 rounded-lg border flex flex-col justify-between space-y-3 ${
                    quote.isLowestPrice
                      ? 'bg-emerald-50/40 border-emerald-400 ring-1 ring-emerald-300'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div>
                        {quote.isLowestPrice && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded mb-1">
                            <Trophy className="w-3 h-3" /> Best Price Offer
                          </span>
                        )}
                        <h3 className="font-bold text-sm text-slate-900">
                          {quote.vendorRef?.companyName || 'Supplier'}
                        </h3>
                        <p className="text-[10px] text-slate-500 font-mono">GST: {quote.vendorRef?.gstNumber}</p>
                      </div>
                      <StatusPill status={quote.status} />
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-600 py-1.5 border-y border-slate-200 my-2">
                      <span className="flex items-center gap-1 text-amber-700 font-medium">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        {quote.vendorRef?.rating?.toFixed(1) || '5.0'} Rating
                      </span>
                      <span className="flex items-center gap-1 text-slate-700">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {quote.deliveryTimelineDays} Days
                      </span>
                    </div>

                    <div className="space-y-1 text-xs py-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Line Items:</span>
                      {quote.items?.map((it, idx) => (
                        <div key={idx} className="flex justify-between text-[11px] text-slate-600">
                          <span className="truncate max-w-[130px]">{it.itemName} (x{it.quantity})</span>
                          <span className="font-mono text-slate-900">${Number(it.lineTotal).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">Total Bid:</span>
                      <span
                        className={`text-base font-bold font-mono ${
                          quote.isLowestPrice ? 'text-emerald-800' : 'text-slate-900'
                        }`}
                      >
                        ${Number(quote.totalAmount).toFixed(2)}
                      </span>
                    </div>

                    {quote.status !== 'shortlisted' && quote.status !== 'rejected' && (
                      <button
                        disabled={shortlisting === quote._id}
                        onClick={() => handleShortlist(quote._id)}
                        className="w-full py-1.5 rounded bg-[#714B67] hover:bg-[#56384E] text-white text-xs font-semibold shadow-sm flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>{shortlisting === quote._id ? 'Sending...' : 'Shortlist & Request Approval'}</span>
                      </button>
                    )}

                    {quote.status === 'shortlisted' && (
                      <div className="p-1.5 rounded bg-purple-50 border border-purple-200 text-[#714B67] text-[11px] font-semibold text-center">
                        ✓ Shortlisted & Sent to Manager
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
