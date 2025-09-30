import { CampaignData, CampaignMetrics } from '../types/campaign';

export const sampleData: CampaignData[] = [
  { channel: 'Google Ads', impressions: 50000, clicks: 2500, cost: 1200, leads: 300 },
  { channel: 'Facebook Ads', impressions: 80000, clicks: 3000, cost: 2800, leads: 250 },
  { channel: 'Zalo OA', impressions: 20000, clicks: 800, cost: 1500, leads: 100 },
  { channel: 'Email', impressions: 15000, clicks: 600, cost: 400, leads: 120 },
  { channel: 'CRM Retarget', impressions: 10000, clicks: 500, cost: 300, leads: 90 },
];

export function calculateMetrics(data: CampaignData[]): CampaignMetrics {
  const totalCost = data.reduce((sum, item) => sum + item.cost, 0);
  const totalLeads = data.reduce((sum, item) => sum + item.leads, 0);
  const avgCostPerLead = totalLeads > 0 ? totalCost / totalLeads : 0;
  const roi = totalCost > 0 ? (totalLeads * 100) / totalCost : 0;

  return {
    totalCost,
    totalLeads,
    avgCostPerLead,
    roi,
  };
}

export function calculateCostPerLead(cost: number, leads: number): number {
  return leads > 0 ? cost / leads : 0;
}

export function calculateClickRate(clicks: number, impressions: number): number {
  return impressions > 0 ? clicks / impressions : 0;
}

export function calculateConversionRate(leads: number, clicks: number): number {
  return clicks > 0 ? leads / clicks : 0;
}