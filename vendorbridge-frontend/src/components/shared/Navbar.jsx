import React from 'react';
import { useAuthStore } from '../../app/store';
import { NotificationDropdown } from './NotificationDropdown';
import { LogOut, Shield, Layers, UserCheck } from 'lucide-react';
import api from '../../api/axiosClient';

const ROLE_LABELS = {
  admin: 'Administrator',
  procurement_officer: 'Purchase Officer',
  manager: 'Approving Manager',
  vendor: 'Vendor Portal',
};

const DEMO_PERSONAS = [
  { role: 'admin', label: 'Admin', email: 'admin@vendorbridge.local' },
  { role: 'procurement_officer', label: 'Purchase Officer', email: 'officer@vendorbridge.local' },
  { role: 'manager', label: 'Manager', email: 'manager@vendorbridge.local' },
  { role: 'vendor', label: 'Vendor (Apex)', email: 'sales@apexsupplies.com' },
];

export const Navbar = () => {
  const { user, logout, setUser } = useAuthStore();

  const handleQuickSwitch = async (email) => {
    try {
      const res = await api.post('/auth/login', { email, password: 'Password@123' });
      if (res.data?.data) {
        setUser(res.data.data.user, res.data.data.accessToken);
        window.location.reload();
      }
    } catch (e) {
      console.error('Switch error', e);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#714B67] text-white px-4 sm:px-6 py-2.5 flex items-center justify-between shadow-md">
      {/* Brand & App Title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-white/15 flex items-center justify-center font-bold text-white text-base">
            VB
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5 leading-none">
              VendorBridge <span className="text-[10px] font-normal text-purple-200 uppercase tracking-widest bg-white/10 px-1.5 py-0.5 rounded">Purchase ERP</span>
            </h1>
            <p className="text-[11px] text-purple-200 mt-0.5 font-medium">
              {ROLE_LABELS[user?.role] || user?.role}
            </p>
          </div>
        </div>
      </div>

      {/* Demo Switcher & User Profile */}
      <div className="flex items-center gap-3">
        {/* Switch Persona Quick Pills */}
        <div className="hidden lg:flex items-center gap-1 bg-black/20 p-1 rounded-md text-xs">
          <span className="text-[11px] text-purple-200 px-2 font-medium">
            Persona:
          </span>
          {DEMO_PERSONAS.map((p) => (
            <button
              key={p.role}
              onClick={() => handleQuickSwitch(p.email)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                user?.email === p.email
                  ? 'bg-white text-[#714B67] font-bold shadow-sm'
                  : 'text-purple-100 hover:bg-white/10'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <NotificationDropdown />

        <div className="flex items-center gap-2.5 pl-2 border-l border-white/20">
          <div className="hidden sm:block text-right">
            <p className="text-xs font-semibold text-white leading-tight">{user?.name}</p>
            <p className="text-[10px] text-purple-200 leading-tight">{user?.email}</p>
          </div>

          <button
            onClick={logout}
            title="Sign Out"
            className="p-1.5 rounded bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
