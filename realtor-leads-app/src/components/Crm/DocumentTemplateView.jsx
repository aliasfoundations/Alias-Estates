import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

export function getDefaultDocTemplate(docType, client = {}) {
  const clientName = client?.full_name || '[CLIENT NAME / BROKERAGE]';
  const clientBrokerage = client?.brokerage ? `${clientName} • ${client.brokerage}` : clientName;
  const clientAddress = client?.city_market || 'Dubai Hills Estate, Dubai';
  const clientEmail = client?.contact_email || client?.email || 'client@aliasestates.com';

  if (docType === 'PROPOSAL') {
    return {
      title: 'Project Proposal — Marketing & Business Upscaling',
      status: 'Pending',
      amount: '$1,000.00/mo',
      due_date: 'December 30, 2026',
      summary: 'To accept this proposal, approve below. ALIAS will issue the service agreement, onboarding form, and initial invoice.',
      details: {
        docNumber: '#AEF-P0001',
        issueDate: 'December 16, 2026',
        companyAddress: 'Dubai Hills Estate, Dubai',
        companyPhone: '+1 (555) 000-0000',
        contactEmail: 'billing@aliasfoundation.org',
        clientLine1: clientBrokerage,
        clientLine2: clientAddress,
        clientLine3: clientEmail,
        bannerTitle: 'PROJECT PROPOSAL — MARKETING & BUSINESS UPSCALING',
        sections: [
          {
            heading: '01 / EXECUTIVE SUMMARY',
            body: 'ALIAS Foundations Inc. proposes a tailored monthly marketing and business upscaling partnership designed to elevate Client\'s brand authority, inbound lead flow, and conversion pipeline.',
          },
          {
            heading: '02 / PROPOSED DELIVERABLES',
            body: 'Includes brand positioning & messaging, growth strategy, 30 custom monthly content assets, multi-platform publishing, and targeted lead generation campaigns.',
          },
          {
            heading: '03 / TIMELINE & MILESTONES',
            body: 'Week 1: Brand & Market Audit | Week 2: Strategy & Asset Setup | Weeks 3–4: Campaign Launch, Content Rollout & Performance Optimization.',
          },
          {
            heading: '04 / INVESTMENT',
            body: 'Monthly Retainer: $1,000.00 USD/month | Onboarding & Brand Audit: Included. Billed monthly in advance; payable within 14 days of invoice issue.',
          },
          {
            heading: '05 / NEXT STEPS',
            body: 'To accept this proposal, approve below. Upon approval, ALIAS will issue the service agreement, onboarding form, and initial invoice.',
          },
        ],
        authorizedSignature: 'Praveen Bruce — CEO, ALIAS Foundations',
      },
    };
  }

  if (docType === 'CONTRACT') {
    return {
      title: 'Service Agreement — Marketing & Business Upscaling',
      status: 'Pending',
      amount: '$1,000.00/mo',
      due_date: 'December 16, 2026',
      summary: 'Standard month-to-month creative & social management agreement.',
      details: {
        docNumber: '#AEF-C0001',
        issueDate: 'December 16, 2026',
        companyAddress: 'Dubai Hills Estate, Dubai',
        companyPhone: '+1 (555) 000-0000',
        contactEmail: 'billing@aliasfoundation.org',
        clientLine1: clientBrokerage,
        clientLine2: clientAddress,
        clientLine3: clientEmail,
        bannerTitle: 'SERVICE AGREEMENT — MARKETING & BUSINESS UPSCALING',
        sections: [
          {
            heading: '01 / SCOPE OF SERVICES',
            body: 'ALIAS Foundations Inc. ("ALIAS") will provide monthly marketing and business upscaling services, including brand positioning, growth strategy, content creation, and lead generation campaigns tailored to Client.',
          },
          {
            heading: '02 / FEES & PAYMENT',
            body: 'Client agrees to a monthly service fee of $1,000.00 USD, billed monthly in advance. Invoices are due within 14 days of issue via bank transfer or card.',
          },
          {
            heading: '03 / APPROVALS & COMPLIANCE',
            body: 'Client retains final editorial approval before any campaign or content goes live and is responsible for providing required brand assets, disclaimers, and regulatory notices.',
          },
          {
            heading: '04 / TERM & TERMINATION',
            body: 'This Agreement operates on a month-to-month basis. Either party may terminate or pause with written notice prior to the next billing cycle.',
          },
          {
            heading: '05 / OWNERSHIP & CONFIDENTIALITY',
            body: 'Upon full payment, Client owns all final deliverables created for Client. Both parties agree to keep all non-public business and account information strictly confidential.',
          },
        ],
        authorizedSignature: 'Praveen Bruce — CEO, ALIAS Foundations',
      },
    };
  }

  // INVOICE
  return {
    title: 'Invoice #AEF0001 — ALIAS Foundations',
    status: 'Unpaid',
    amount: '$1,000',
    due_date: 'December 29, 2026',
    summary: 'Payment due within 14 days of issue. Covers monthly marketing & business upscaling services.',
    details: {
      invoiceNumber: '#AEF0001',
      issueDate: 'December 15, 2026',
      companyAddress: 'Dubai Hills Estate, Dubai',
      companyPhone: '+1 (555) 000-0000',
      contactEmail: 'billing@aliasfoundation.org',
      clientLine1: clientBrokerage,
      clientLine2: clientAddress,
      clientLine3: clientEmail,
      paymentLine1: 'Bank Transfer / Stripe',
      paymentLine2: 'ALIAS Foundations Inc.',
      paymentLine3: 'Routing / Account #',
      taxLabel: 'TAX (0%)',
      taxAmount: '$0',
      lineItems: [
        { item: 'MARKETING & BUSINESS UPSCALING SERVICE', qty: '01', price: '$1,000', subtotal: '$1,000' },
        { item: 'BRAND POSITIONING & GROWTH STRATEGY', qty: '01', price: 'INCLUDED', subtotal: '$0' },
        { item: 'CONTENT & LEAD GENERATION CAMPAIGNS', qty: '01', price: 'INCLUDED', subtotal: '$0' },
      ],
      authorizedSignature: 'Praveen Bruce — CEO, ALIAS Foundations',
    },
  };
}

export default function DocumentTemplateView({
  docType,
  doc,
  client,
  editable = false,
  onChange,
}) {
  const defaults = getDefaultDocTemplate(docType, client);
  const details = { ...defaults.details, ...(doc?.details || {}) };

  const updateRoot = (patch) => {
    if (!onChange) return;
    onChange({
      ...defaults,
      ...doc,
      ...patch,
      details,
    });
  };

  const updateDetails = (patch) => {
    if (!onChange) return;
    onChange({
      ...defaults,
      ...doc,
      details: {
        ...details,
        ...patch,
      },
    });
  };

  const isCompleted =
    doc?.status === 'Approved' || doc?.status === 'Signed' || doc?.status === 'Paid';

  const inputCls =
    'bg-white/75 border border-dashed border-[#FF184C]/40 rounded px-1.5 py-0.5 focus:outline-none focus:border-[#FF184C] focus:bg-white transition';

  const sections = Array.isArray(details.sections)
    ? details.sections
    : defaults.details.sections || [];

  const lineItems = Array.isArray(details.lineItems)
    ? details.lineItems
    : defaults.details.lineItems || [];

  const displayClient1 = details.clientLine1 || defaults.details.clientLine1;
  const displayClient2 = details.clientLine2 || defaults.details.clientLine2;
  const displayClient3 = details.clientLine3 || defaults.details.clientLine3;

  return (
    <div className="bg-[#F4EFE6] border border-[#E2DBD0] rounded-2xl shadow-[0_12px_36px_rgba(17,24,39,0.08)] p-5 sm:p-10 md:p-12 text-[#1F2937] space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h2
            style={{ fontFamily: "'Helvetica Neue', sans-serif" }}
            className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#FF184C] uppercase"
          >
            {docType}
          </h2>
          <div className="mt-4 space-y-1.5 text-[11px] sm:text-xs text-gray-700">
            <div className="flex items-center gap-2">
              <span className="font-semibold uppercase tracking-wider text-gray-600 w-28 shrink-0">
                {docType === 'PROPOSAL'
                  ? 'PROPOSAL NO.:'
                  : docType === 'CONTRACT'
                  ? 'AGREEMENT NO.:'
                  : 'INVOICE NUMBER:'}
              </span>
              {editable ? (
                <input
                  type="text"
                  value={
                    docType === 'INVOICE'
                      ? details.invoiceNumber || ''
                      : details.docNumber || ''
                  }
                  onChange={(e) =>
                    updateDetails(
                      docType === 'INVOICE'
                        ? { invoiceNumber: e.target.value }
                        : { docNumber: e.target.value }
                    )
                  }
                  className={`${inputCls} font-semibold text-gray-900 w-36`}
                />
              ) : (
                <span className="font-semibold text-gray-900">
                  {docType === 'INVOICE'
                    ? details.invoiceNumber || doc?.title
                    : details.docNumber || doc?.title}
                </span>
              )}
            </div>

            {docType !== 'CONTRACT' && (
              <div className="flex items-center gap-2">
                <span className="font-semibold uppercase tracking-wider text-gray-600 w-28 shrink-0">
                  DATE:
                </span>
                {editable ? (
                  <input
                    type="text"
                    value={details.issueDate || ''}
                    onChange={(e) => updateDetails({ issueDate: e.target.value })}
                    className={`${inputCls} w-40`}
                  />
                ) : (
                  <span>{details.issueDate || ''}</span>
                )}
              </div>
            )}

            <div className="flex items-center gap-2">
              <span className="font-semibold uppercase tracking-wider text-gray-600 w-28 shrink-0">
                {docType === 'PROPOSAL'
                  ? 'VALID UNTIL:'
                  : docType === 'CONTRACT'
                  ? 'EFFECTIVE DATE:'
                  : 'DUE DATE:'}
              </span>
              {editable ? (
                <input
                  type="text"
                  value={doc?.due_date ?? defaults.due_date}
                  onChange={(e) => updateRoot({ due_date: e.target.value })}
                  className={`${inputCls} w-40`}
                />
              ) : (
                <span>{doc?.due_date || defaults.due_date}</span>
              )}
            </div>
          </div>
        </div>

        <div className="sm:text-right">
          <div
            style={{ fontFamily: "'Helvetica Neue', sans-serif" }}
            className="text-sm sm:text-base font-bold tracking-[-0.03em] text-[#FF184C] uppercase leading-[1.05]"
          >
            ALIAS
            <br />
            FOUNDATIONS
          </div>
          <div className="mt-3 text-[10.5px] sm:text-[11px] text-gray-600 space-y-1">
            {editable ? (
              <>
                <input
                  type="text"
                  value={details.companyAddress || ''}
                  onChange={(e) => updateDetails({ companyAddress: e.target.value })}
                  className={`${inputCls} sm:text-right w-48 block sm:ml-auto`}
                />
                <input
                  type="text"
                  value={details.companyPhone || ''}
                  onChange={(e) => updateDetails({ companyPhone: e.target.value })}
                  className={`${inputCls} sm:text-right w-48 block sm:ml-auto`}
                />
              </>
            ) : (
              <>
                <div>{details.companyAddress}</div>
                <div>{details.companyPhone}</div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Prepared By / For (or Bill To / Payment Method) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
        <div>
          <div className="font-serif italic text-base text-gray-900 mb-1">
            {docType === 'INVOICE'
              ? 'Bill To:'
              : docType === 'CONTRACT'
              ? 'Service Provider:'
              : 'Prepared By:'}
          </div>
          {docType === 'INVOICE' ? (
            <div className="text-xs text-gray-700 space-y-1">
              {editable ? (
                <>
                  <input
                    type="text"
                    value={displayClient1}
                    onChange={(e) => updateDetails({ clientLine1: e.target.value })}
                    className={`${inputCls} font-semibold text-gray-900 w-full`}
                  />
                  <input
                    type="text"
                    value={displayClient2}
                    onChange={(e) => updateDetails({ clientLine2: e.target.value })}
                    className={`${inputCls} w-full`}
                  />
                  <input
                    type="text"
                    value={displayClient3}
                    onChange={(e) => updateDetails({ clientLine3: e.target.value })}
                    className={`${inputCls} w-full`}
                  />
                </>
              ) : (
                <>
                  <div className="font-semibold text-gray-900">{displayClient1}</div>
                  <div>{displayClient2}</div>
                  <div>{displayClient3}</div>
                </>
              )}
            </div>
          ) : (
            <div className="text-xs text-gray-700 space-y-0.5">
              <div className="font-semibold text-gray-900">ALIAS Foundations Inc.</div>
              <div>{details.contactEmail || 'billing@aliasfoundation.org'}</div>
            </div>
          )}
        </div>

        <div className="sm:text-right">
          <div className="font-serif italic text-base text-gray-900 mb-1">
            {docType === 'INVOICE'
              ? 'Payment Method'
              : docType === 'CONTRACT'
              ? 'Client:'
              : 'Prepared For:'}
          </div>
          {docType === 'INVOICE' ? (
            <div className="text-xs text-gray-700 space-y-1">
              {editable ? (
                <>
                  <input
                    type="text"
                    value={details.paymentLine1 || ''}
                    onChange={(e) => updateDetails({ paymentLine1: e.target.value })}
                    className={`${inputCls} sm:text-right w-full`}
                  />
                  <input
                    type="text"
                    value={details.paymentLine2 || ''}
                    onChange={(e) => updateDetails({ paymentLine2: e.target.value })}
                    className={`${inputCls} font-semibold text-gray-900 sm:text-right w-full`}
                  />
                  <input
                    type="text"
                    value={details.paymentLine3 || ''}
                    onChange={(e) => updateDetails({ paymentLine3: e.target.value })}
                    className={`${inputCls} sm:text-right w-full`}
                  />
                </>
              ) : (
                <>
                  <div>{details.paymentLine1}</div>
                  <div className="font-semibold text-gray-900">{details.paymentLine2}</div>
                  <div>{details.paymentLine3}</div>
                </>
              )}
            </div>
          ) : (
            <div className="text-xs text-gray-700 space-y-1">
              {editable ? (
                <>
                  <input
                    type="text"
                    value={displayClient1}
                    onChange={(e) => updateDetails({ clientLine1: e.target.value })}
                    className={`${inputCls} font-semibold text-gray-900 sm:text-right w-full`}
                  />
                  <input
                    type="text"
                    value={displayClient2}
                    onChange={(e) => updateDetails({ clientLine2: e.target.value })}
                    className={`${inputCls} sm:text-right w-full`}
                  />
                  <input
                    type="text"
                    value={displayClient3}
                    onChange={(e) => updateDetails({ clientLine3: e.target.value })}
                    className={`${inputCls} sm:text-right w-full`}
                  />
                </>
              ) : (
                <>
                  <div className="font-semibold text-gray-900">{displayClient1}</div>
                  <div>{displayClient2}</div>
                  <div>{displayClient3}</div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Content: Sectioned Box for Proposal/Contract OR Line-Item Table for Invoice */}
      {docType === 'INVOICE' ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-800 text-xs">
            <thead>
              <tr className="border-b border-gray-800 bg-[#EFE9DE]">
                <th className="text-left font-semibold uppercase tracking-wider px-3 py-2.5 border-r border-gray-800">
                  Description
                </th>
                <th className="text-center font-semibold uppercase tracking-wider px-2 py-2.5 border-r border-gray-800 w-16">
                  Qty
                </th>
                <th className="text-right font-semibold uppercase tracking-wider px-3 py-2.5 border-r border-gray-800 w-24">
                  Price
                </th>
                <th className="text-right font-semibold uppercase tracking-wider px-3 py-2.5 w-24">
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody>
              {lineItems.map((row, idx) => (
                <tr key={idx} className="border-b border-gray-400/60">
                  <td className="px-2.5 py-2 border-r border-gray-800 font-medium text-gray-900">
                    {editable ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={row.item || ''}
                          onChange={(e) => {
                            const next = [...lineItems];
                            next[idx] = { ...row, item: e.target.value };
                            updateDetails({ lineItems: next });
                          }}
                          className={`${inputCls} w-full`}
                        />
                        {lineItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = lineItems.filter((_, i) => i !== idx);
                              updateDetails({ lineItems: next });
                            }}
                            className="text-gray-400 hover:text-red-600 cursor-pointer shrink-0"
                            title="Remove row"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ) : (
                      row.item
                    )}
                  </td>
                  <td className="px-2 py-2 border-r border-gray-800 text-center text-gray-700">
                    {editable ? (
                      <input
                        type="text"
                        value={row.qty || ''}
                        onChange={(e) => {
                          const next = [...lineItems];
                          next[idx] = { ...row, qty: e.target.value };
                          updateDetails({ lineItems: next });
                        }}
                        className={`${inputCls} w-12 text-center`}
                      />
                    ) : (
                      row.qty
                    )}
                  </td>
                  <td className="px-2.5 py-2 border-r border-gray-800 text-right text-gray-800">
                    {editable ? (
                      <input
                        type="text"
                        value={row.price || ''}
                        onChange={(e) => {
                          const next = [...lineItems];
                          next[idx] = { ...row, price: e.target.value };
                          updateDetails({ lineItems: next });
                        }}
                        className={`${inputCls} w-20 text-right`}
                      />
                    ) : (
                      row.price
                    )}
                  </td>
                  <td className="px-2.5 py-2 text-right font-medium text-gray-900">
                    {editable ? (
                      <input
                        type="text"
                        value={row.subtotal ?? (row.price === 'INCLUDED' ? '$0' : row.price || '')}
                        onChange={(e) => {
                          const next = [...lineItems];
                          next[idx] = { ...row, subtotal: e.target.value };
                          updateDetails({ lineItems: next });
                        }}
                        className={`${inputCls} w-20 text-right`}
                      />
                    ) : (
                      row.subtotal ?? (row.price === 'INCLUDED' ? '$0' : row.price)
                    )}
                  </td>
                </tr>
              ))}
              {editable && (
                <tr className="border-b border-gray-400/60">
                  <td colSpan={4} className="px-3 py-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        updateDetails({
                          lineItems: [
                            ...lineItems,
                            { item: 'NEW LINE ITEM', qty: '01', price: '$0', subtotal: '$0' },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF184C] hover:underline cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      Add Row
                    </button>
                  </td>
                </tr>
              )}
              <tr className="border-t border-gray-800 border-b border-gray-400/60">
                <td
                  colSpan={3}
                  className="px-3 py-2 text-right uppercase tracking-wider font-semibold text-gray-700 border-r border-gray-800"
                >
                  Subtotal
                </td>
                <td className="px-3 py-2 text-right font-semibold text-gray-900">
                  {editable ? (
                    <input
                      type="text"
                      value={doc?.amount ?? defaults.amount}
                      onChange={(e) => updateRoot({ amount: e.target.value })}
                      className={`${inputCls} w-20 text-right font-semibold`}
                    />
                  ) : (
                    doc?.amount || defaults.amount
                  )}
                </td>
              </tr>
              <tr className="border-b border-gray-400/60">
                <td
                  colSpan={3}
                  className="px-3 py-2 text-right uppercase tracking-wider font-semibold text-gray-700 border-r border-gray-800"
                >
                  {details.taxLabel || 'TAX (0%)'}
                </td>
                <td className="px-3 py-2 text-right text-gray-700">
                  {details.taxAmount || '$0'}
                </td>
              </tr>
              <tr className="border-t border-gray-800 bg-[#EFE9DE]">
                <td
                  colSpan={3}
                  className="px-3 py-2.5 text-right font-serif italic text-base text-[#FF184C] border-r border-gray-800"
                >
                  Grand Total
                </td>
                <td className="px-3 py-2.5 text-right font-bold text-sm text-[#FF184C]">
                  {doc?.amount || defaults.amount}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <div className="border border-gray-800">
          <div className="bg-[#EFE9DE] border-b border-gray-800 px-3.5 py-2.5">
            {editable ? (
              <input
                type="text"
                value={details.bannerTitle || ''}
                onChange={(e) => updateDetails({ bannerTitle: e.target.value })}
                className={`${inputCls} font-bold text-xs uppercase tracking-wider text-gray-900 w-full`}
              />
            ) : (
              <div className="font-bold text-xs uppercase tracking-wider text-gray-900">
                {details.bannerTitle}
              </div>
            )}
          </div>
          <div className="divide-y divide-gray-400/70">
            {sections.map((sec, idx) => (
              <div key={idx} className="px-3.5 py-3 space-y-1">
                {editable ? (
                  <>
                    <input
                      type="text"
                      value={sec.heading || ''}
                      onChange={(e) => {
                        const next = [...sections];
                        next[idx] = { ...sec, heading: e.target.value };
                        updateDetails({ sections: next });
                      }}
                      className={`${inputCls} text-[11px] font-bold uppercase tracking-wider text-[#FF184C] w-full`}
                    />
                    <textarea
                      rows={2}
                      value={sec.body || ''}
                      onChange={(e) => {
                        const next = [...sections];
                        next[idx] = { ...sec, body: e.target.value };
                        updateDetails({ sections: next });
                      }}
                      className={`${inputCls} text-xs text-gray-800 leading-relaxed w-full`}
                    />
                  </>
                ) : (
                  <>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF184C]">
                      {sec.heading}
                    </div>
                    <p className="text-xs text-gray-800 leading-relaxed">{sec.body}</p>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Signatures */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4">
        <div>
          <div className="font-serif italic text-sm text-gray-900 mb-3">
            Authorized Signature
          </div>
          <div className="font-serif italic text-lg text-gray-700 pb-1 border-b border-gray-800">
            Praveen Bruce
          </div>
          <div className="text-[11px] text-gray-600 mt-1.5">
            {details.authorizedSignature || 'Praveen Bruce — CEO, ALIAS Foundations'}
          </div>
        </div>

        <div className="sm:text-right">
          <div className="font-serif italic text-sm text-gray-900 mb-3">
            {docType === 'PROPOSAL' ? 'Client Approval' : 'Client Signature'}
          </div>
          <div className="font-serif italic text-lg text-gray-800 pb-1 border-b border-gray-800 min-h-[29px]">
            {isCompleted ? `${client?.full_name || 'Client'} ✓` : ''}
          </div>
          <div className="text-[11px] text-gray-600 mt-1.5">
            {client?.full_name || '[Client Name / Date]'} • {doc?.status || defaults.status}
          </div>
        </div>
      </div>

      {/* Terms & Contact */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-300/70 text-[11px] text-gray-600">
        {docType === 'INVOICE' ? (
          <div>
            <div className="font-semibold uppercase tracking-wider text-gray-700 mb-1">
              Terms &amp; Conditions
            </div>
            {editable ? (
              <textarea
                rows={2}
                value={doc?.summary ?? defaults.summary}
                onChange={(e) => updateRoot({ summary: e.target.value })}
                className={`${inputCls} w-full`}
              />
            ) : (
              <p className="leading-relaxed">{doc?.summary || defaults.summary}</p>
            )}
          </div>
        ) : (
          <div>
            <div className="font-semibold uppercase tracking-wider text-gray-700 mb-1">
              For Any Questions, Please Contact
            </div>
            <div>
              {details.contactEmail || 'billing@aliasfoundation.org'} • {details.companyPhone || '+1 (555) 000-0000'}
            </div>
          </div>
        )}
        {docType === 'INVOICE' && (
          <div className="sm:text-right">
            <div className="font-semibold uppercase tracking-wider text-gray-700 mb-1">
              For Any Questions, Please Contact
            </div>
            <div>
              {details.contactEmail || 'billing@aliasfoundation.org'}
              <br />
              {details.companyPhone || '+1 (555) 000-0000'}
            </div>
          </div>
        )}
      </div>

      {/* Bottom ALIAS Estates Logo */}
      <div className="pt-4 flex justify-center">
        <img
          src="/crm/assets/alias-logo.png"
          alt="ALIAS Estates"
          className="h-9 sm:h-11 object-contain"
        />
      </div>
    </div>
  );
}
