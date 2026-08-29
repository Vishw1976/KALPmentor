import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../app/store';
import { StatusPill } from '../../components/shared/StatusPill';
import api from '../../api/axiosClient';
import { Download, CheckCircle, PlusCircle, Search, FileText } from 'lucide-react';

export const PurchaseOrdersPage = () => {
  const { user } = useAuthStore();
  const [pos, setPos] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [creatingInvoiceForPO, setCreatingInvoiceForPO] = useState(null);
  const [taxRate, setTaxRate] = useState(18);

  const fetchPOs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/purchase-orders', { params: { search } });
      if (res.data?.data) {
        setPos(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPOs();
  }, [search]);

  const handleDownloadPDF = async (poId, poNumber) => {
    try {
      const res = await api.get(`/purchase-orders/${poId}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${poNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      alert('Failed to download PDF');
    }
  };

  const handleAcknowledge = async (poId) => {
    try {
      await api.patch(`/purchase-orders/${poId}/status`, { status: 'acknowledged' });
      await fetchPOs();
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to acknowledge');
    }
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    if (!creatingInvoiceForPO) return;

    try {
      await api.post('/invoices', {
        poRef: creatingInvoiceForPO._id,
        taxRate: Number(taxRate),
      });
      setCreatingInvoiceForPO(null);
      alert('Vendor Bill successfully created! Check the Vendor Bills tab.');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to generate invoice');
    }
  };

  return (
    <div className="space-y-4">
      {/* Control Ribbon */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-base font-bold text-slate-800">
          Purchase Orders
        </h1>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search PO Number..."
            className="w-full bg-white border border-slate-300 rounded pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#714B67]"
          />
        </div>
      </div>

      {/* PO Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">Loading purchase orders...</div>
        ) : pos.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            No Purchase Orders generated yet. (Auto-created when manager approves a bid)
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="odoo-table">
              <thead>
                <tr>
                  <th>PO Reference</th>
                  <th>Vendor / Supplier</th>
                  <th>RFQ Source</th>
                  <th>Order Date</th>
                  <th>Total Untaxed</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pos.map((po) => (
                  <tr key={po._id}>
                    <td className="font-mono font-bold text-[#714B67]">
                      {po.poNumber}
                    </td>

                    <td className="font-semibold text-slate-800">
                      {po.vendorRef?.companyName || 'Supplier'}
                    </td>

                    <td className="text-slate-600 truncate max-w-xs">
                      {po.rfqRef?.title}
                    </td>

                    <td className="text-slate-600">
                      {new Date(po.createdAt).toLocaleDateString()}
                    </td>

                    <td className="font-mono font-semibold text-slate-900">
                      ${Number(po.totalAmount).toFixed(2)}
                    </td>

                    <td>
                      <StatusPill status={po.status} />
                    </td>

                    <td className="text-right space-x-1.5">
                      <button
                        onClick={() => handleDownloadPDF(po._id, po.poNumber)}
                        className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <Download className="w-3 h-3 text-slate-500" /> Print PDF
                      </button>

                      {user?.role === 'vendor' && po.status === 'issued' && (
                        <button
                          onClick={() => handleAcknowledge(po._id)}
                          className="px-2.5 py-1 rounded bg-[#008784] hover:bg-[#006B68] text-white text-xs font-semibold transition-colors"
                        >
                          Acknowledge
                        </button>
                      )}

                      {(user?.role === 'procurement_officer' || user?.role === 'admin') && (
                        <button
                          onClick={() => setCreatingInvoiceForPO(po)}
                          className="px-2.5 py-1 rounded bg-[#714B67] hover:bg-[#56384E] text-white text-xs font-semibold transition-colors"
                        >
                          Create Bill
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Invoice Generator Modal */}
      {creatingInvoiceForPO && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-lg p-5 border border-slate-300 shadow-xl space-y-3.5 text-slate-800">
            <h3 className="font-bold text-sm text-slate-900">
              Create Vendor Bill for {creatingInvoiceForPO.poNumber}
            </h3>
            <p className="text-xs text-slate-600">
              Calculates subtotal, configurable GST slab, and grand total.
            </p>

            <form onSubmit={handleCreateInvoice} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Applicable GST Rate (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  required
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                  className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#714B67]"
                />
              </div>

              <div className="p-3 rounded bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div className="flex justify-between text-slate-600">
                  <span>Untaxed Subtotal:</span>
                  <span className="font-mono">${Number(creatingInvoiceForPO.totalAmount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST ({taxRate}%):</span>
                  <span className="font-mono">${((creatingInvoiceForPO.totalAmount * taxRate) / 100).toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200">
                  <span>Grand Total:</span>
                  <span className="font-mono text-emerald-800">
                    $
                    {(
                      creatingInvoiceForPO.totalAmount +
                      (creatingInvoiceForPO.totalAmount * taxRate) / 100
                    ).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreatingInvoiceForPO(null)}
                  className="flex-1 py-1.5 rounded bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1.5 rounded bg-[#714B67] hover:bg-[#56384E] text-white text-xs font-semibold shadow-sm transition-colors"
                >
                  Generate Vendor Bill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
