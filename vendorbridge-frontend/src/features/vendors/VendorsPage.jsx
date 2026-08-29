import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../app/store';
import { StatusPill } from '../../components/shared/StatusPill';
import api from '../../api/axiosClient';
import { Search, Building, CheckCircle, Ban, Star, Mail, Phone, MapPin } from 'lucide-react';

export const VendorsPage = () => {
  const { user } = useAuthStore();
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/vendors', { params });
      if (res.data?.data) {
        setVendors(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, [search, statusFilter]);

  const handleStatusChange = async (vendorId, nextStatus) => {
    setActionLoading(vendorId);
    try {
      await api.patch(`/vendors/${vendorId}/status`, { status: nextStatus });
      await fetchVendors();
    } catch (e) {
      alert(e.response?.data?.message || 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Control Ribbon */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-base font-bold text-slate-800">
            Vendors & Suppliers Directory
          </h1>
          <p className="text-xs text-slate-500">
            Verified suppliers, GST identification, category tags, and approval governance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by company or GST..."
              className="w-full bg-white border border-slate-300 rounded pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#714B67]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-slate-300 text-xs rounded px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-[#714B67]"
          >
            <option value="">Status: All</option>
            <option value="pending">To Approve</option>
            <option value="approved">Approved</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Vendors Grid */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-xs">Loading vendors...</div>
      ) : vendors.length === 0 ? (
        <div className="bg-white p-12 rounded-lg border border-slate-200 text-center text-slate-400 text-xs">
          No vendors found matching the criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vendors.map((v) => (
            <div
              key={v._id}
              className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{v.companyName}</h3>
                    <span className="text-[11px] font-mono text-slate-500 block">
                      GST: {v.gstNumber}
                    </span>
                  </div>
                  <StatusPill status={v.status} />
                </div>

                <div className="flex items-center gap-1 text-amber-700 text-xs font-semibold my-1.5">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span>{v.rating?.toFixed(1) || '5.0'} Rating</span>
                </div>

                <div className="space-y-1 text-xs text-slate-600 border-t border-slate-100 pt-2 mt-2">
                  <p className="flex items-center gap-1.5 truncate">
                    <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{v.contactPerson}</span>
                  </p>
                  <p className="flex items-center gap-1.5 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{v.email}</span>
                  </p>
                  <p className="flex items-center gap-1.5 truncate">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{v.phone}</span>
                  </p>
                </div>

                {v.category && v.category.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2.5 pt-2 border-t border-slate-100">
                    {v.category.map((cat, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Admin Actions */}
              {user?.role === 'admin' && (
                <div className="pt-2.5 border-t border-slate-200 flex gap-2">
                  {v.status !== 'approved' && (
                    <button
                      disabled={actionLoading === v._id}
                      onClick={() => handleStatusChange(v._id, 'approved')}
                      className="flex-1 py-1 rounded bg-[#008784] hover:bg-[#006B68] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1 disabled:opacity-50"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Approve
                    </button>
                  )}

                  {v.status !== 'suspended' && (
                    <button
                      disabled={actionLoading === v._id}
                      onClick={() => handleStatusChange(v._id, 'suspended')}
                      className="flex-1 py-1 rounded bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 text-xs font-semibold transition-colors flex items-center justify-center gap-1 disabled:opacity-50"
                    >
                      <Ban className="w-3.5 h-3.5" /> Suspend
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
