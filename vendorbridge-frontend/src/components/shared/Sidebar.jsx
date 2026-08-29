import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../app/store';
import {
  LayoutDashboard,
  Building2,
  FileText,
  CheckCircle2,
  ShoppingBag,
  Receipt,
  History,
  BarChart3,
  Users,
} from 'lucide-react';

export const Sidebar = () => {
  const { user } = useAuthStore();
  const role = user?.role || 'vendor';

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'procurement_officer', 'manager', 'vendor'] },
    { path: '/rfqs', label: 'Purchase RFQs', icon: FileText, roles: ['admin', 'procurement_officer', 'manager', 'vendor'] },
    { path: '/approvals', label: 'To Approve', icon: CheckCircle2, roles: ['admin', 'manager', 'procurement_officer'] },
    { path: '/purchase-orders', label: 'Purchase Orders', icon: ShoppingBag, roles: ['admin', 'procurement_officer', 'manager', 'vendor'] },
    { path: '/invoices', label: 'Vendor Bills', icon: Receipt, roles: ['admin', 'procurement_officer', 'manager', 'vendor'] },
    { path: '/vendors', label: 'Vendors', icon: Building2, roles: ['admin', 'procurement_officer'] },
    { path: '/users', label: 'Users & Roles', icon: Users, roles: ['admin'] },
    { path: '/reports', label: 'Reporting', icon: BarChart3, roles: ['admin', 'manager', 'procurement_officer'] },
    { path: '/activity-logs', label: 'Audit Trail', icon: History, roles: ['admin', 'procurement_officer', 'manager', 'vendor'] },
  ];

  const filteredItems = navItems.filter((item) => item.roles.includes(role));

  return (
    <aside className="w-60 bg-white border-r border-slate-200 flex flex-col justify-between p-3 hidden md:flex min-h-[calc(100vh-53px)] shadow-sm">
      <div className="space-y-1">
        <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Procurement Menu
        </div>
        {filteredItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-[#714B67] text-white shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>

      <div className="p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-500 text-[11px]">
        <span className="font-bold text-slate-700 block">Odoo Enterprise v17</span>
        <span className="text-[10px] text-slate-400">VendorBridge Module</span>
      </div>
    </aside>
  );
};
