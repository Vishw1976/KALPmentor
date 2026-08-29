import React, { useState, useEffect } from 'react';
import api from '../../api/axiosClient';
import { X, DollarSign, Clock, Send } from 'lucide-react';

export const QuotationSubmissionModal = ({ isOpen, onClose, rfq, existingQuote, onSubmitted }) => {
  const [items, setItems] = useState([]);
  const [deliveryDays, setDeliveryDays] = useState(14);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (rfq && isOpen) {
      if (existingQuote) {
        setItems(existingQuote.items);
        setDeliveryDays(existingQuote.deliveryTimelineDays);
        setNotes(existingQuote.notes || '');
      } else {
        setItems(
          rfq.items.map((it) => ({
            itemName: it.name,
            quantity: it.quantity,
            unitPrice: 0,
          }))
        );
        setDeliveryDays(14);
        setNotes('');
      }
    }
  }, [rfq, existingQuote, isOpen]);

  if (!isOpen || !rfq) return null;

  const updatePrice = (idx, price) => {
    const next = [...items];
    next[idx].unitPrice = Number(price);
    setItems(next);
  };

  const calculatedTotal = items.reduce(
    (sum, it) => sum + (it.unitPrice || 0) * (it.quantity || 1),
    0
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (existingQuote) {
        await api.patch(`/quotations/${existingQuote._id}`, {
          items,
          deliveryTimelineDays: Number(deliveryDays),
          notes,
        });
      } else {
        await api.post(`/rfqs/${rfq._id}/quotations`, {
          items,
          deliveryTimelineDays: Number(deliveryDays),
          notes,
        });
      }

      onSubmitted();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Quotation submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white w-full max-w-xl rounded-lg p-6 border border-slate-300 shadow-xl space-y-4 my-8 text-slate-800">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="font-bold text-base text-slate-900">
              {existingQuote ? `Edit Supplier Quotation (v${existingQuote.version + 1})` : 'Submit Supplier Quotation'}
            </h2>
            <p className="text-xs text-slate-500 truncate max-w-sm">RFQ: {rfq.title}</p>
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 block">Unit Price Proposal *</label>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-slate-800">{item.itemName}</p>
                    <span className="text-[11px] text-slate-500">Qty: {item.quantity}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="text-slate-500 text-xs">$</span>
                    <input
                      type="number"
                      min="0.01"
                      step="any"
                      required
                      placeholder="Price"
                      value={item.unitPrice || ''}
                      onChange={(e) => updatePrice(idx, e.target.value)}
                      className="w-24 bg-white border border-slate-300 rounded px-2 py-1 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#714B67]"
                    />
                  </div>

                  <div className="w-20 text-right font-semibold text-slate-700">
                    ${((item.unitPrice || 0) * (item.quantity || 1)).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Delivery Lead Time (Days) *
              </label>
              <input
                type="number"
                min="1"
                required
                value={deliveryDays}
                onChange={(e) => setDeliveryDays(e.target.value)}
                className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#714B67]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Terms & Conditions</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Included warranty, shipment terms..."
                className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#714B67]"
              />
            </div>
          </div>

          <div className="p-3 rounded bg-slate-100 border border-slate-200 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Total Bid Amount:</span>
            <span className="text-base font-bold text-emerald-700 font-mono">
              ${calculatedTotal.toFixed(2)}
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded bg-[#008784] hover:bg-[#006B68] text-white text-xs font-semibold shadow-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{loading ? 'Submitting...' : existingQuote ? 'Save Revision' : 'Confirm & Submit Bid'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
