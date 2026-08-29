import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../app/store';
import { StatusPill } from '../../components/shared/StatusPill';
import api from '../../api/axiosClient';
import { Download, Mail, CheckCircle2, Search } from 'lucide-react';

export const InvoicesPage = () => {
  const { user } = useAuthStore();
  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [emailing, setEmailing] = useState(null);
  const [paying, setPaying] = useState(null);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const res = await api.get('/invoices', { params: { search } });
      if (res.data?.data) {
        setInvoices(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [search]);

  const handleDownloadPDF = async (invId, invoiceNumber) => {
    try {
      const res = await api.get(`/invoices/${invId}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${invoiceNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      alert('Failed to download invoice PDF');
    }
  };

  const handleSendEmail = async (invId) => {
    setEmailing(invId);
    try {
      await api.post(`/invoices/${invId}/send-email`);
      alert('Invoice email dispatched to supplier with PDF attachment!');
      await fetchInvoices();
    } catch (e) {
      alert(e.response?.data?.message || 'Email delivery failed');
    } finally {
      setEmailing(null);
    }
  };

  const handleMarkPaid = async (invId) => {
    setPaying(invId);
    try {
      await api.patch(`/invoices/${invId}/status`, { status: 'paid' });
      await fetchInvoices();
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to update status');
    } finally {
      setPaying(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Control Ribbon */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-base font-bold text-slate-800">
          Vendor Bills (Tax Invoices)
        </h1>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Bill Number..."
            className="w-full bg-white border border-slate-300 rounded pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#714B67]"
          />
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">Loading vendor bills...</div>
        ) : invoices.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            No Vendor Bills found. Create one from an issued Purchase Order.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="odoo-table">
              <thead>
                <tr>
                  <th>Number</th>
                  <th>Vendor</th>
                  <th>Source PO</th>
                  <th>Bill Date</th>
                  <th>Untaxed Amount</th>
                  <th>Tax ({invoices[0]?.taxRate || 18}%)</th>
                  <th>Total Due</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv._id}>
                    <td className="font-mono font-bold text-[#714B67]">
                      {inv.invoiceNumber}
                    </td>

                    <td className="font-semibold text-slate-800">
                      {inv.vendorRef?.companyName}
                    </td>

                    <td className="font-mono text-slate-600">
                      {inv.poRef?.poNumber}
                    </td>

                    <td className="text-slate-600">
                      {new Date(inv.createdAt).toLocaleDateString()}
                    </td>

                    <td className="font-mono text-slate-700">
                      ${Number(inv.subtotal).toFixed(2)}
                    </td>

                    <td className="font-mono text-slate-500">
                      ${Number(inv.taxAmount).toFixed(2)}
                    </td>

                    <td className="font-mono font-bold text-emerald-800">
                      ${Number(inv.grandTotal).toFixed(2)}
                    </td>

                    <td>
                      <StatusPill status={inv.status} />
                    </td>

                    <td className="text-right space-x-1.5">
                      <button
                        onClick={() => handleDownloadPDF(inv._id, inv.invoiceNumber)}
                        className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <Download className="w-3 h-3 text-slate-500" /> Print
                      </button>

                      {(user?.role === 'procurement_officer' || user?.role === 'admin') && (
                        <>
                          <button
                            disabled={emailing === inv._id}
                            onClick={() => handleSendEmail(inv._id)}
                            className="px-2.5 py-1 rounded bg-[#714B67] hover:bg-[#56384E] text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors disabled:opacity-50"
                          >
                            <Mail className="w-3 h-3" />
                            <span>{emailing === inv._id ? 'Sending...' : 'Send Email'}</span>
                          </button>

                          {inv.status !== 'paid' && (
                            <button
                              disabled={paying === inv._id}
                              onClick={() => handleMarkPaid(inv._id)}
                              className="px-2.5 py-1 rounded bg-[#008784] hover:bg-[#006B68] text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span>{paying === inv._id ? 'Processing...' : 'Register Payment'}</span>
                            </button>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
