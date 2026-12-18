import React, { useState } from 'react';
import { Copy, Check, Send, Webhook, Upload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/apiClient';

export default function IntegrationsPage({ onWebhookLeadCreated, onOpenCsvImport }) {
  const { realtor } = useAuth();
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const webhookUrl = `${window.location.origin}/api/webhooks/leads`;

  const copyText = async (text, setter) => {
    await navigator.clipboard.writeText(text);
    setter(true);
    setTimeout(() => setter(false), 1800);
  };

  const sendTestWebhook = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await api.webhooks.testLead(realtor.webhook_key, {
        full_name: 'Oliver Grant (Webhook Test)',
        email: 'oliver.grant@example.com',
        phone: '+1 (512) 555-0133',
        lead_type: 'Buyer',
        source: 'Website Audit',
        budget_min: 1900000,
        budget_max: 2400000,
        target_area: 'Westlake Hills',
        timeline: '0-3 months',
        property_interest: 'ALIAS Signature Modern Estate',
        pre_approved: true,
        notes_summary: 'Submitted via ALIAS Website Audit CTA.',
      });
      setTestResult(res);
      onWebhookLeadCreated();
    } catch (err) {
      setTestResult({ error: err.message });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Lead Capture &amp; <span className="font-playfair-accent">Webhooks</span>
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Connect your ALIAS Website, Instagram &amp; Facebook Lead Ads, Zapier, or CSV spreadsheets
          directly into your private pipeline.
        </p>
      </div>

      {/* Webhook Credentials */}
      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#FF184C] flex items-center justify-center">
            <Webhook className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">Your Private Webhook Endpoint</h2>
            <p className="text-xs text-gray-500">
              Incoming leads are automatically scored (0–100) and tagged Hot if 75+.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
              POST Webhook URL
            </label>
            <div className="flex gap-2">
              <input
                readOnly
                value={webhookUrl}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 font-mono text-xs text-gray-800"
              />
              <button
                type="button"
                onClick={() => copyText(webhookUrl, setCopiedUrl)}
                className="px-3.5 py-2 rounded-xl border border-gray-200 hover:border-[#FF184C] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedUrl ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                {copiedUrl ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
              Realtor API Key (`x-api-key` header)
            </label>
            <div className="flex gap-2">
              <input
                readOnly
                value={realtor?.webhook_key || ''}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 font-mono text-xs text-gray-800"
              />
              <button
                type="button"
                onClick={() => copyText(realtor?.webhook_key || '', setCopiedKey)}
                className="px-3.5 py-2 rounded-xl border border-gray-200 hover:border-[#FF184C] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedKey ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                {copiedKey ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={sendTestWebhook}
            disabled={testing}
            className="bg-[#FF184C] hover:bg-[#E01442] text-white px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            {testing ? 'Sending Test Lead...' : 'Send Test Webhook Lead'}
          </button>

          <button
            type="button"
            onClick={onOpenCsvImport}
            className="px-4 py-2.5 rounded-xl border border-gray-200 hover:border-[#FF184C] text-xs font-semibold text-gray-700 inline-flex items-center gap-2 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Bulk CSV Import
          </button>
        </div>

        {testResult && (
          <div
            className={`rounded-xl p-3.5 text-xs ${
              testResult.error
                ? 'bg-red-50 border border-red-200 text-red-700'
                : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
            }`}
          >
            {testResult.error ? (
              testResult.error
            ) : (
              <>
                Test lead ingested! Smart Score: <strong>{testResult.score}/100</strong> •
                Temperature: <strong>{testResult.temperature}</strong> • Hot Alert Triggered:{' '}
                <strong>{testResult.hot_alert_triggered ? 'Yes' : 'No'}</strong>
              </>
            )}
          </div>
        )}
      </div>

      {/* JSON Payload Example */}
      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-3">
        <h3 className="text-sm font-bold text-gray-900">Sample JSON Payload (Website / Zapier / Meta)</h3>
        <pre className="p-4 rounded-xl bg-gray-900 text-gray-100 text-xs overflow-x-auto leading-relaxed">
{`POST /api/webhooks/leads
Headers: { "Content-Type": "application/json", "x-api-key": "${realtor?.webhook_key || 'YOUR_API_KEY'}" }

{
  "full_name": "Sophia Kensington",
  "email": "sophia@example.com",
  "phone": "+1 (512) 488-2910",
  "lead_type": "Buyer",
  "source": "Instagram",
  "budget_min": 2200000,
  "budget_max": 2950000,
  "target_area": "Westlake Hills",
  "timeline": "0-3 months",
  "property_interest": "Villa Luminosa",
  "pre_approved": true
}`}
        </pre>
      </div>
    </div>
  );
}
