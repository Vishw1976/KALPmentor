import React, { useState, useEffect } from 'react';
import api from '../../api/axiosClient';
import { Search } from 'lucide-react';

export const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users', { params: { search } });
      if (res.data?.data) {
        setUsers(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.patch(`/users/${userId}/role`, { role: newRole });
      await fetchUsers();
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to update role');
    }
  };

  const handleToggleStatus = async (userId, currentActive) => {
    try {
      await api.patch(`/users/${userId}/role`, { isActive: !currentActive });
      await fetchUsers();
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to toggle status');
    }
  };

  return (
    <div className="space-y-4">
      {/* Control Ribbon */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-base font-bold text-slate-800">
            User Accounts & Security Roles
          </h1>
          <p className="text-xs text-slate-500">
            RBAC permissions, access control, and user deactivation.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users..."
            className="w-full bg-white border border-slate-300 rounded pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#714B67]"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400 text-xs">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="odoo-table">
              <thead>
                <tr>
                  <th>User / Email</th>
                  <th>Security Role</th>
                  <th>Status</th>
                  <th>Created On</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <p className="font-semibold text-slate-900">{u.name}</p>
                      <p className="text-slate-500 text-[11px]">{u.email}</p>
                    </td>
                    <td>
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        className="bg-white border border-slate-300 text-xs rounded px-2 py-1 text-slate-800 focus:outline-none focus:border-[#714B67]"
                      >
                        <option value="admin">Administrator</option>
                        <option value="procurement_officer">Purchase Officer</option>
                        <option value="manager">Manager / Approver</option>
                        <option value="vendor">Vendor</option>
                      </select>
                    </td>
                    <td>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10.5px] font-bold ${
                          u.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="text-right">
                      <button
                        onClick={() => handleToggleStatus(u._id, u.isActive)}
                        className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                          u.isActive
                            ? 'bg-white hover:bg-rose-50 text-rose-700 border border-rose-300'
                            : 'bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-300'
                        }`}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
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
