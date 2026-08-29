import React, { useState, useEffect } from 'react';
import api from '../../api/axiosClient';
import { X, Plus, Trash2, FileText } from 'lucide-react';

export const CreateRFQModal = ({ isOpen, onClose, onCreated }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [items, setItems] = useState([
    { name: '', specification: '', quantity: 1, unit: 'Units' },
  ]);
  const [availableVendors, setAvailableVendors] = useState([]);
  const [selectedVendors, setSelectedVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      const d = new Date();
      d.setDate(d.getDate() + 7);
      setDeadline(d.toISOString().slice(0, 16));

      api.get('/vendors?status=approved').then((res) => {
        if (res.data?.data) {
          setAvailableVendors(res.data.data);
          setSelectedVendors(res.data.data.map((v) => v._id));
        }
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const addItem = () => {
    setItems([...items, { name: '', specification: '', quantity: 1, unit: 'Units' }]);
  };

  const removeItem = (index) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    const next = [...items];
    next[index][field] = field === 'quantity' ? Number(value) : value;
    setItems(next);
  };

  const toggleVendor = (vendorId) => {
    if (selectedVendors.includes(vendorId)) {
      setSelectedVendors(selectedVendors.filter((id) => id !== vendorId));
    } else {
      setSelectedVendors([...selectedVendors, vendorId]);
    }
  };

  const handleSubmit = async (publishImmediately = false) => {
    setError('');
    setLoading(true);

    try {
      const payload = {
        title,
        description,
        deadline: new Date(deadline).toISOString(),
        items,
        invitedVendorRefs: selectedVendors,
      };

      const res = await api.post('/rfqs', payload);
      const createdRFQ = res.data?.data;

      if (publishImmediately && createdRFQ?._id) {
        await api.post(`/rfqs/${createdRFQ._id}/publish`, {
          invitedVendorRefs: selectedVendors,
        });
      }

      onCreated();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create RFQ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-lg p-6 border border-slate-300 shadow-xl space-y-4 my-8 text-slate-800">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-[#714B67] text-white flex items-center justify-center text-xs font-bold">
              RFQ
            </div>
            <div>
              <h2 className="font-bold text-base text-slate-900">New Request For Quotation</h2>
              <p className="text-xs text-slate-500">Define specifications, items, and supplier invitees</p>
            </div>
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

        <div className="space-y-3.5 max-h-[65vh] overflow-y-auto pr-1">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">RFQ Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Procurement of Network Switches & Power Units"
              className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#714B67]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Internal Description / Scope</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Scope, warranty specifications, delivery location..."
              className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#714B67]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Order Deadline *</label>
            <input
              type="datetime-local"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#714B67]"
            />
          </div>

          {/* Line items section */}
          <div className="space-y-2 pt-2 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800">Products & Line Items *</label>
              <button
                type="button"
                onClick={addItem}
                className="text-xs text-[#008784] hover:underline flex items-center gap-1 font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Add a line
              </button>
            </div>

            {items.map((item, idx) => (
              <div key={idx} className="p-2.5 rounded-md bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Product Name"
                    value={item.name}
                    onChange={(e) => updateItem(idx, 'name', e.target.value)}
                    className="flex-1 bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-800"
                  />
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                    className="w-20 bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-800"
                  />
                  <input
                    type="text"
                    placeholder="Unit"
                    value={item.unit}
                    onChange={(e) => updateItem(idx, 'unit', e.target.value)}
                    className="w-20 bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-800"
                  />
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Specification details"
                  value={item.specification}
                  onChange={(e) => updateItem(idx, 'specification', e.target.value)}
                  className="w-full bg-white border border-slate-250 rounded px-2.5 py-1 text-[11px] text-slate-600"
                />
              </div>
            ))}
          </div>

          {/* Invited Vendors Selection */}
          <div className="space-y-2 pt-2 border-t border-slate-200">
            <label className="text-xs font-bold text-slate-800 block">
              Invited Vendors ({selectedVendors.length} selected)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {availableVendors.map((v) => (
                <label
                  key={v._id}
                  className={`p-2 rounded-md border flex items-center gap-2 cursor-pointer text-xs transition-colors ${
                    selectedVendors.includes(v._id)
                      ? 'bg-purple-50 border-[#714B67] text-[#714B67] font-semibold'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedVendors.includes(v._id)}
                    onChange={() => toggleVendor(v._id)}
                    className="rounded border-slate-300 text-[#714B67] focus:ring-0"
                  />
                  <div className="truncate">
                    <span className="block truncate">{v.companyName}</span>
                    <span className="text-[10px] text-slate-400">{v.gstNumber}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-3 border-t border-slate-200">
          <button
            type="button"
            disabled={loading}
            onClick={() => handleSubmit(false)}
            className="flex-1 py-2 rounded-md bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-300 transition-colors disabled:opacity-50"
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => handleSubmit(true)}
            className="flex-1 py-2 rounded-md bg-[#714B67] hover:bg-[#56384E] text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Send by Email / Publish'}
          </button>
        </div>
      </div>
    </div>
  );
};
