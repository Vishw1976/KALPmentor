import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../app/store';
import api from '../../api/axiosClient';
import { Lock, Mail, Building, Phone, ArrowRight, UserCheck } from 'lucide-react';

export const LoginPage = () => {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { setUser } = useAuthStore();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e?.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data?.data) {
        setUser(res.data.data.user, res.data.data.accessToken);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        name,
        email,
        password,
        role: 'vendor',
        companyName,
        gstNumber: gstNumber || '27AAAAA0000A1Z5',
        contactPerson: name,
        phone: phone || '+91 9999999999',
        category: ['General'],
        address: 'Vendor Address',
      };

      const res = await api.post('/auth/signup', payload);
      if (res.data?.data) {
        setUser(res.data.data.user, res.data.data.accessToken);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const quickFillAndLogin = async (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password@123');
    setIsSignup(false);
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', { email: demoEmail, password: 'Password@123' });
      if (res.data?.data) {
        setUser(res.data.data.user, res.data.data.accessToken);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Quick login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#F8F9FA]">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex w-12 h-12 rounded-lg bg-[#714B67] items-center justify-center text-white font-bold text-xl mb-3 shadow-sm">
            VB
          </div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            VendorBridge ERP
          </h1>
          <p className="text-xs text-slate-500 mt-1">Enterprise Procurement & Vendor Management System</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-lg p-6 sm:p-8 shadow-sm border border-slate-200">
          {/* Tabs */}
          <div className="flex bg-slate-100 rounded-md p-1 mb-5">
            <button
              onClick={() => { setIsSignup(false); setError(''); }}
              className={`flex-1 py-1.5 rounded text-xs font-semibold transition-all ${
                !isSignup
                  ? 'bg-white text-[#714B67] shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsSignup(true); setError(''); }}
              className={`flex-1 py-1.5 rounded text-xs font-semibold transition-all ${
                isSignup
                  ? 'bg-white text-[#714B67] shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Register Supplier
            </button>
          </div>

          {error && (
            <div className="mb-4 p-2.5 rounded bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          {!isSignup ? (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full bg-white border border-slate-300 rounded-md pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#714B67] focus:ring-1 focus:ring-[#714B67]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white border border-slate-300 rounded-md pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#714B67] focus:ring-1 focus:ring-[#714B67]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-2.5 rounded-md bg-[#714B67] hover:bg-[#56384E] text-white text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>{loading ? 'Authenticating...' : 'Log In'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Contact Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#714B67]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Apex Industrial Supplies"
                  className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#714B67]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">GST Number</label>
                <input
                  type="text"
                  value={gstNumber}
                  onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                  placeholder="27AABCA1234F1Z5"
                  className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#714B67]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Business Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sales@company.com"
                  className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#714B67]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#714B67]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-2.5 rounded-md bg-[#008784] hover:bg-[#006B68] text-white text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>{loading ? 'Submitting...' : 'Register Vendor Account'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          {/* Demo Login Quick-Fill */}
          <div className="mt-5 pt-4 border-t border-slate-200">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2.5 text-center">
              Quick Switch Demo Personas
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => quickFillAndLogin('admin@vendorbridge.local')}
                className="p-2 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-colors"
              >
                <span className="font-semibold text-slate-800 block text-xs">Administrator</span>
                <span className="text-[10px] text-slate-500 truncate block">admin@vendorbridge...</span>
              </button>

              <button
                type="button"
                onClick={() => quickFillAndLogin('officer@vendorbridge.local')}
                className="p-2 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-colors"
              >
                <span className="font-semibold text-[#714B67] block text-xs">Purchase Officer</span>
                <span className="text-[10px] text-slate-500 truncate block">officer@vendorbridge...</span>
              </button>

              <button
                type="button"
                onClick={() => quickFillAndLogin('manager@vendorbridge.local')}
                className="p-2 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-colors"
              >
                <span className="font-semibold text-[#008784] block text-xs">Manager</span>
                <span className="text-[10px] text-slate-500 truncate block">manager@vendorbridge...</span>
              </button>

              <button
                type="button"
                onClick={() => quickFillAndLogin('sales@apexsupplies.com')}
                className="p-2 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-colors"
              >
                <span className="font-semibold text-emerald-800 block text-xs">Vendor (Apex)</span>
                <span className="text-[10px] text-slate-500 truncate block">sales@apexsupplies...</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
