export interface CampaignData {
  channel: string;
  impressions: number;
  clicks: number;
  cost: number;
  leads: number;
}

export interface CampaignMetrics {
  totalCost: number;
  totalLeads: number;
  avgCostPerLead: number;
  roi: number;
}

export interface Insight {
  type: 'warning' | 'opportunity' | 'success';
  channel: string;
  message: string;
  impact: string;
}

export interface ScenarioAdjustment {
  channel: string;
  budgetChange: number;
  newBudget: number;
  newLeads: number;
  newCostPerLead: number;
}

export interface AIRecommendation {
  title: string;
  description: string;
  expectedImpact: string;
  priority: 'high' | 'medium' | 'low';
}