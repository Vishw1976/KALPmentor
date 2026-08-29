import React, { useState, useEffect } from 'react';
import api from '../../api/axiosClient';
import { History, Clock } from 'lucide-react';

export const ActivityLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [entityType, setEntityType] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (entityType) params.entityType = entityType;
      const res = await api.get('/activity-logs', { params });
      if (res.data?.data) {
        setLogs(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [entityType]);

  return (
    <div className="space-y-4">
      {/* Control Ribbon */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-base font-bold text-slate-800">
            Audit Trail (System Chatter / History)
          </h1>
          <p className="text-xs text-slate-500">
            Immutable log of all state-changing activities and transitions.
          </p>
        </div>

        <select
          value={entityType}
          onChange={(e) => setEntityType(e.target.value)}
          className="bg-white border border-slate-300 text-xs rounded px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-[#714B67]"
        >
          <option value="">Filter by Model: All</option>
          <option value="RFQ">RFQ</option>
          <option value="Quotation">Quotation</option>
          <option value="Approval">Approval</option>
          <option value="PurchaseOrder">Purchase Order</option>
          <option value="Invoice">Vendor Bill</option>
          <option value="Vendor">Vendor</option>
          <option value="User">User</option>
        </select>
      </div>

      {/* Logs Table / Timeline */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">Loading audit trail...</div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">No audit logs found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="odoo-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Action</th>
                  <th>Entity Type</th>
                  <th>Performed By</th>
                  <th>Details / Changes</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log._id}>
                    <td className="text-slate-500 whitespace-nowrap text-xs">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>

                    <td className="font-mono font-bold text-[#714B67] text-xs">
                      {log.action}
                    </td>

                    <td>
                      <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[11px] font-semibold border border-slate-200">
                        {log.entityType}
                      </span>
                    </td>

                    <td className="text-slate-800 font-medium">
                      {log.performedByRef?.name || 'Automated / System'}
                    </td>

                    <td className="font-mono text-slate-500 text-[11px] max-w-xs truncate">
                      {log.metadata && Object.keys(log.metadata).length > 0
                        ? JSON.stringify(log.metadata)
                        : '—'}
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
