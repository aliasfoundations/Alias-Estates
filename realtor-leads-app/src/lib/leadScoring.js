export function computeLeadScore(lead) {
  let score = 0;
  if (lead.phone && String(lead.phone).trim().length >= 7) score += 25;

  const timeline = String(lead.timeline || '').toLowerCase();
  if (
    timeline.includes('0-3') ||
    timeline.includes('0–3') ||
    timeline.includes('immediate') ||
    timeline.includes('asap') ||
    timeline.includes('30 day')
  ) {
    score += 25;
  }

  if (Number(lead.budget_min) > 0 || Number(lead.budget_max) > 0) score += 20;

  if (
    (lead.property_interest && String(lead.property_interest).trim().length > 0) ||
    (lead.target_area && String(lead.target_area).trim().length > 0)
  ) {
    score += 15;
  }

  const notes = String(lead.notes_summary || '').toLowerCase();
  if (
    lead.pre_approved ||
    notes.includes('pre-approved') ||
    notes.includes('preapproved') ||
    notes.includes('cash buyer')
  ) {
    score += 15;
  }

  return Math.min(100, score);
}

export function formatCurrency(value) {
  if (!value && value !== 0) return '—';
  const num = Number(value);
  if (Number.isNaN(num)) return '—';
  if (num >= 1_000_000) {
    return `$${(num / 1_000_000).toFixed(num % 1_000_000 === 0 ? 0 : 2)}M`;
  }
  if (num >= 1_000) {
    return `$${Math.round(num / 1_000)}K`;
  }
  return `$${num.toLocaleString()}`;
}

export function formatBudgetRange(min, max) {
  if (!min && !max) return 'Not specified';
  if (min && max && min === max) return formatCurrency(min);
  if (min && max) return `${formatCurrency(min)} – ${formatCurrency(max)}`;
  if (max) return `Up to ${formatCurrency(max)}`;
  return `From ${formatCurrency(min)}`;
}

export function formatRelativeDate(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.round(diffMs / 60000);
  if (Math.abs(diffMins) < 60) {
    return diffMins >= 0 ? `${diffMins}m ago` : `in ${Math.abs(diffMins)}m`;
  }
  const diffHours = Math.round(diffMins / 60);
  if (Math.abs(diffHours) < 24) {
    return diffHours >= 0 ? `${diffHours}h ago` : `in ${Math.abs(diffHours)}h`;
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function isFollowUpDueOrOverdue(lead) {
  if (!lead.next_follow_up_at) return false;
  if (['Closed', 'Lost'].includes(lead.status)) return false;
  const dueTime = new Date(lead.next_follow_up_at).getTime();
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);
  return dueTime <= endOfToday.getTime();
}

export const PIPELINE_STATUSES = [
  'New',
  'Contacted',
  'Qualified',
  'Tour Scheduled',
  'Under Contract',
  'Closed',
  'Lost',
];

export const KANBAN_STATUSES = [
  'New',
  'Contacted',
  'Tour Scheduled',
  'Under Contract',
  'Closed',
];

export const LEAD_TYPES = ['Buyer', 'Seller', 'Investor', 'Renter', 'Both'];
export const TEMPERATURES = ['Hot', 'Warm', 'Cold'];
export const LEAD_SOURCES = [
  'Instagram',
  'Facebook',
  'Website Audit',
  'Google',
  'Referral',
  'LinkedIn',
  'CSV Import',
];
