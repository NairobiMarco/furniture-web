import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { ADMIN_API_CONFIG } from '@/services/api';
import { Button, InputField, PageHeader, Panel, StatusText } from '@/components/ui/Primitives';

export function SettingsPage() {
  const { settings, updateSettings, resetPreviewData } = useAdmin();
  const [form, setForm] = useState(settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Configure brand identity, GST & shipping defaults, storefront links, and shared backend environment references."
        actions={
          <Button variant="secondary" size="sm" onClick={resetPreviewData}>
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Preview Data
          </Button>
        }
      />

      {/* Shared Backend Integration Overview */}
      <Panel className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E4DFD6]">
          <div>
            <h2 className="text-sm font-semibold text-[#1F1E1C]">Shared Backend Environment</h2>
            <p className="text-xs text-[#78736B] mt-0.5">
              Configured exclusively through <span className="font-mono-num">admin-panel/.env</span> (no secrets stored in client code).
            </p>
          </div>
          <StatusText
            label={ADMIN_API_CONFIG.isLiveConnected ? 'Live API Connected' : 'Local Preview Adapter'}
            tone={ADMIN_API_CONFIG.isLiveConnected ? 'nominal' : 'warning'}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 text-xs">
          <div>
            <p className="text-[#78736B]">VITE_API_BASE_URL</p>
            <p className="font-mono-num text-[#1F1E1C] mt-1 break-all">
              {ADMIN_API_CONFIG.baseUrl || 'Unset (using localStorage preview)'}
            </p>
          </div>
          <div>
            <p className="text-[#78736B]">VITE_RAZORPAY_KEY_ID</p>
            <p className="font-mono-num text-[#1F1E1C] mt-1">
              {ADMIN_API_CONFIG.razorpayKeyConfigured ? 'Configured in environment' : 'Unset'}
            </p>
          </div>
          <div>
            <p className="text-[#78736B]">VITE_STOREFRONT_URL</p>
            <p className="font-mono-num text-[#1F1E1C] mt-1 break-all">
              {ADMIN_API_CONFIG.storefrontUrl}
            </p>
          </div>
        </div>
      </Panel>

      <form onSubmit={handleSave} className="space-y-6">
        <Panel className="p-6 space-y-4">
          <h2 className="text-sm font-semibold text-[#1F1E1C] pb-3 border-b border-[#E4DFD6]">
            Atelier & Tax Configuration
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Brand Name"
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
            />
            <InputField
              label="GSTIN"
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value })}
            />
            <InputField
              label="Support Email"
              type="email"
              value={form.supportEmail}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
            />
            <InputField
              label="Support Phone"
              value={form.supportPhone}
              onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
            />
            <InputField
              label="WhatsApp Support Number (Digits)"
              value={form.whatsappSupportNumber}
              onChange={(e) => setForm({ ...form, whatsappSupportNumber: e.target.value })}
            />
            <InputField
              label="Order Number Prefix"
              value={form.orderPrefix}
              onChange={(e) => setForm({ ...form, orderPrefix: e.target.value })}
            />
          </div>
          <InputField
            label="Registered Showroom Address"
            value={form.registeredAddress}
            onChange={(e) => setForm({ ...form, registeredAddress: e.target.value })}
          />
        </Panel>

        <Panel className="p-6 space-y-4">
          <h2 className="text-sm font-semibold text-[#1F1E1C] pb-3 border-b border-[#E4DFD6]">
            Operations & Media CDN Defaults
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <InputField
              label="Default GST (%)"
              type="number"
              min={0}
              max={28}
              value={form.defaultTaxPercent}
              onChange={(e) => setForm({ ...form, defaultTaxPercent: Number(e.target.value) })}
            />
            <InputField
              label="Free White-Glove Threshold (INR)"
              type="number"
              min={0}
              value={form.freeShippingThreshold}
              onChange={(e) => setForm({ ...form, freeShippingThreshold: Number(e.target.value) })}
            />
            <InputField
              label="Default Low-Stock Alert"
              type="number"
              min={1}
              value={form.lowStockThresholdDefault}
              onChange={(e) => setForm({ ...form, lowStockThresholdDefault: Number(e.target.value) })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="360° & 3D Media CDN Base URL"
              value={form.cdnBaseUrl}
              onChange={(e) => setForm({ ...form, cdnBaseUrl: e.target.value })}
            />
            <InputField
              label="Customer Storefront URL"
              value={form.storefrontUrl}
              onChange={(e) => setForm({ ...form, storefrontUrl: e.target.value })}
            />
          </div>
          <div className="flex flex-wrap gap-6 pt-2 text-xs text-[#59554F]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.whiteGloveEnabled}
                onChange={(e) => setForm({ ...form, whiteGloveEnabled: e.target.checked })}
              />
              Enable white-glove delivery option
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.autoApproveVerifiedReviews}
                onChange={(e) =>
                  setForm({ ...form, autoApproveVerifiedReviews: e.target.checked })
                }
              />
              Auto-approve verified purchase reviews
            </label>
          </div>
        </Panel>

        <div className="flex justify-end">
          <Button type="submit">Save Settings</Button>
        </div>
      </form>
    </div>
  );
}
