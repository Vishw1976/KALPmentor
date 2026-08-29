import React, { useState, useEffect } from 'react';
import api from '../../api/axiosClient';
import { Download, Trophy, Star, Building, BarChart2 } from 'lucide-react';

export const ReportsPage = () => {
  const [vendorData, setVendorData] = useState([]);
  const [spendingData, setSpendingData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      try {
        const [vRes, sRes] = await Promise.all([
          api.get('/reports/vendor-performance'),
          api.get('/reports/spending-summary'),
        ]);

        if (vRes.data?.data) setVendorData(vRes.data.data);
        if (sRes.data?.data) setSpendingData(sRes.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const handleExportCSV = async (type) => {
    try {
      const res = await api.get(`/reports/export?type=${type}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}-report.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      alert('CSV Export failed');
    }
  };

  return (
    <div className="space-y-4">
      {/* Control Ribbon */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-base font-bold text-slate-800">
            Reporting & Spend Analysis
          </h1>
          <p className="text-xs text-slate-500">
            Aggregated supplier metrics, award distribution, and CSV exports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExportCSV('vendor-performance')}
            className="px-3 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Performance CSV
          </button>

          <button
            onClick={() => handleExportCSV('spending')}
            className="px-3 py-1.5 rounded bg-[#714B67] hover:bg-[#56384E] text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Spend CSV
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Total RFQs</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {spendingData?.kpis?.rfqCount || 0}
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">Live procurement requests</span>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Evaluated Quotes</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {spendingData?.kpis?.activeQuoteCount || 0}
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">Total bids processed</span>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Awarded POs</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {spendingData?.kpis?.issuedPOCount || 0}
          </p>
          <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">Committed spend orders</span>
        </div>
      </div>

      {/* Vendor Scorecard Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200">
          <h2 className="font-bold text-sm text-slate-900">Supplier Performance Scorecard</h2>
          <p className="text-xs text-slate-500">
            Participation count, awards volume, and cumulative awarded spend.
          </p>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-400 text-xs">Computing report metrics...</div>
        ) : vendorData.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">No vendor performance data yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="odoo-table">
              <thead>
                <tr>
                  <th>Vendor / Supplier</th>
                  <th>Category</th>
                  <th>Rating</th>
                  <th className="text-center">Quotes Bid</th>
                  <th className="text-center">POs Awarded</th>
                  <th className="text-right">Avg Bid ($)</th>
                  <th className="text-right">Total Awarded ($)</th>
                </tr>
              </thead>
              <tbody>
                {vendorData.map((v, idx) => (
                  <tr key={idx}>
                    <td className="font-semibold text-slate-900">
                      {v.companyName}
                    </td>
                    <td className="text-slate-600">
                      {(v.category || []).join(', ') || 'General'}
                    </td>
                    <td className="text-amber-700 font-medium">
                      <span className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        {v.rating?.toFixed(1) || '5.0'}
                      </span>
                    </td>
                    <td className="text-center text-slate-700">{v.totalQuotationsSubmitted}</td>
                    <td className="text-center font-bold text-[#714B67]">
                      {v.totalPOsAwarded}
                    </td>
                    <td className="text-right font-mono text-slate-600">
                      ${Number(v.avgQuotedAmount || 0).toFixed(2)}
                    </td>
                    <td className="text-right font-mono font-bold text-emerald-800">
                      ${Number(v.totalAwardedSpend || 0).toFixed(2)}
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
