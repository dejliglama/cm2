export const THRESHOLDS = {
  ctr: 0.5,
  cpc: 10,
  cpm: 50,
  frequency: 3.5,
  engagement: 1,
  reachPercent: 10,
};

export type RiskSeverity = 'critical' | 'warning' | 'info';

export type RiskFlagType =
  | 'no_campaign'
  | 'no_spend'
  | 'final_push'
  | 'creative_fatigue'
  | 'low_ctr'
  | 'high_cpc'
  | 'high_cpm'
  | 'low_engagement'
  | 'low_reach'
  | 'data_quality';

export interface RiskFlag {
  type: RiskFlagType;
  severity: RiskSeverity;
  message: string;
  action?: string;
}

export interface MetaInsights {
  impressions?: number;
  reach?: number;
  clicks?: number;
  spend?: number;
  ctr?: number;
  cpc?: number;
  cpp?: number;
  cpm?: number;
  frequency?: number;
}

export interface EventWithMeta {
  id: string;
  name: string;
  start_date: string;
  client_id: string;
  some_status?: string;
}

export interface MetaCampaignData {
  id: string;
  meta_campaign_id: string;
  name: string;
  insights: MetaInsights;
  spend_cap?: number;
  daily_budget?: number;
  lifetime_budget?: number;
}

/**
 * Calculate days to event (DTE)
 */
export function calculateDTE(eventDate: string): number {
  const now = new Date();
  const event = new Date(eventDate);
  const diff = event.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/**
 * Analyze event risk based on Meta campaign data
 */
export function analyzeEventRisk(event: EventWithMeta, metaData: MetaCampaignData | null): RiskFlag[] {
  const flags: RiskFlag[] = [];
  const dte = calculateDTE(event.start_date);

  // No campaign linked
  if (!metaData) {
    const severity: RiskSeverity = dte <= 14 ? 'critical' : dte <= 30 ? 'warning' : 'info';
    flags.push({
      type: 'no_campaign',
      severity,
      message: `No Meta campaign linked (${dte} days to event)`,
      action: 'Link a Meta campaign or create one'
    });
    return flags;
  }

  const insights = metaData.insights || {};
  const spend = insights.spend || 0;

  // No spend detected
  if (spend === 0) {
    const severity: RiskSeverity = dte <= 7 ? 'critical' : 'warning';
    flags.push({
      type: 'no_spend',
      severity,
      message: `No ad spend detected (${dte} days to event)`,
      action: 'Activate campaign or check budget'
    });
    return flags;
  }

  // Final push period (0-7 days before event)
  if (dte >= 0 && dte <= 7) {
    flags.push({
      type: 'final_push',
      severity: 'info',
      message: 'Event in final push period',
      action: 'Monitor performance closely, consider budget increase'
    });
  }

  // Creative fatigue (high frequency)
  if (insights.frequency && insights.frequency > THRESHOLDS.frequency) {
    flags.push({
      type: 'creative_fatigue',
      severity: 'warning',
      message: `High ad frequency: ${insights.frequency.toFixed(2)} (threshold: ${THRESHOLDS.frequency})`,
      action: 'Refresh ad creative or adjust targeting'
    });
  }

  // Low CTR
  if (insights.ctr && insights.ctr < THRESHOLDS.ctr) {
    flags.push({
      type: 'low_ctr',
      severity: 'warning',
      message: `Low CTR: ${insights.ctr.toFixed(2)}% (threshold: ${THRESHOLDS.ctr}%)`,
      action: 'Review ad copy and creative'
    });
  }

  // High CPC
  if (insights.cpc && insights.cpc > THRESHOLDS.cpc) {
    flags.push({
      type: 'high_cpc',
      severity: 'warning',
      message: `High CPC: $${insights.cpc.toFixed(2)} (threshold: $${THRESHOLDS.cpc})`,
      action: 'Optimize targeting or bidding strategy'
    });
  }

  // High CPM
  if (insights.cpm && insights.cpm > THRESHOLDS.cpm) {
    flags.push({
      type: 'high_cpm',
      severity: 'warning',
      message: `High CPM: $${insights.cpm.toFixed(2)} (threshold: $${THRESHOLDS.cpm})`,
      action: 'Adjust audience or ad placement'
    });
  }

  // Low reach (if impressions available)
  if (insights.impressions && insights.impressions < 1000 && dte <= 14) {
    flags.push({
      type: 'low_reach',
      severity: 'warning',
      message: `Low impressions: ${insights.impressions} (${dte} days to event)`,
      action: 'Increase budget or broaden targeting'
    });
  }

  return flags;
}

/**
 * Calculate health score based on risk flags
 * Score: 100 (perfect) to 0 (critical issues)
 */
export function calculateHealthScore(flags: RiskFlag[]): number {
  let score = 100;

  for (const flag of flags) {
    if (flag.severity === 'critical') {
      score -= 30;
    } else if (flag.severity === 'warning') {
      score -= 15;
    } else if (flag.severity === 'info') {
      score -= 5;
    }
  }

  return Math.max(0, score);
}

/**
 * Get health status based on score
 */
export function getHealthStatus(score: number): {
  status: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
  color: string;
} {
  if (score >= 90) return { status: 'excellent', color: 'text-green-600' };
  if (score >= 70) return { status: 'good', color: 'text-blue-600' };
  if (score >= 50) return { status: 'fair', color: 'text-yellow-600' };
  if (score >= 30) return { status: 'poor', color: 'text-orange-600' };
  return { status: 'critical', color: 'text-red-600' };
}

/**
 * Get countdown bucket for event
 */
export function getCountdownBucket(dte: number): string {
  if (dte < 0) return 'Past';
  if (dte <= 7) return '0-7 days';
  if (dte <= 14) return '8-14 days';
  if (dte <= 30) return '15-30 days';
  if (dte <= 60) return '31-60 days';
  return '60+ days';
}
