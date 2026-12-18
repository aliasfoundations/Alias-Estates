/**
 * Smart Lead Scoring (0–100)
 * +25 Phone number provided
 * +25 Timeline is 0-3 months or Immediate
 * +20 Budget range specified
 * +15 Specific listing or neighborhood mentioned
 * +15 Pre-approved / Cash buyer flag
 * Leads scoring 75+ are automatically tagged 'Hot'
 */
export function computeLeadScore(lead) {
  let score = 0;

  if (lead.phone && String(lead.phone).trim().length >= 7) {
    score += 25;
  }

  const timeline = String(lead.timeline || '').toLowerCase();
  if (
    timeline.includes('0-3') ||
    timeline.includes('0–3') ||
    timeline.includes('immediate') ||
    timeline.includes('asap') ||
    timeline.includes('30 day') ||
    timeline.includes('1 month')
  ) {
    score += 25;
  }

  if (
    (lead.budget_min !== null && lead.budget_min !== undefined && Number(lead.budget_min) > 0) ||
    (lead.budget_max !== null && lead.budget_max !== undefined && Number(lead.budget_max) > 0)
  ) {
    score += 20;
  }

  if (
    (lead.property_interest && String(lead.property_interest).trim().length > 0) ||
    (lead.target_area && String(lead.target_area).trim().length > 0)
  ) {
    score += 15;
  }

  const notes = String(lead.notes_summary || '').toLowerCase();
  if (
    lead.pre_approved === true ||
    lead.pre_approved === 1 ||
    notes.includes('pre-approved') ||
    notes.includes('preapproved') ||
    notes.includes('cash buyer') ||
    notes.includes('cash offer')
  ) {
    score += 15;
  }

  return Math.min(100, score);
}

export function deriveTemperature(score, explicitTemp) {
  if (score >= 75) return 'Hot';
  if (explicitTemp && ['Hot', 'Warm', 'Cold'].includes(explicitTemp)) {
    return explicitTemp;
  }
  if (score >= 45) return 'Warm';
  return 'Cold';
}
