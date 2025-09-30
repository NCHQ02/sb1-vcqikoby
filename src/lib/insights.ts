import { CampaignData, Insight } from '../types/campaign';
import { calculateCostPerLead } from './data';

export function generateInsights(data: CampaignData[]): Insight[] {
  const insights: Insight[] = [];
  const totalCost = data.reduce((sum, item) => sum + item.cost, 0);
  const totalLeads = data.reduce((sum, item) => sum + item.leads, 0);
  const avgCostPerLead = totalLeads > 0 ? totalCost / totalLeads : 0;

  data.forEach((channel) => {
    const budgetShare = channel.cost / totalCost;
    const leadShare = channel.leads / totalLeads;
    const costPerLead = calculateCostPerLead(channel.cost, channel.leads);
    const clickRate = channel.clicks / channel.impressions;
    const conversionRate = channel.leads / channel.clicks;

    // Flag channels with high spend but low lead generation
    if (budgetShare > 0.5 && leadShare < 0.3) {
      insights.push({
        type: 'warning',
        channel: channel.channel,
        message: `${channel.channel} consumes ${(budgetShare * 100).toFixed(1)}% of budget but generates only ${(leadShare * 100).toFixed(1)}% of leads`,
        impact: 'Consider reallocating budget to higher-performing channels',
      });
    }

    // Identify high-cost-per-lead channels
    if (costPerLead > avgCostPerLead * 2) {
      insights.push({
        type: 'warning',
        channel: channel.channel,
        message: `${channel.channel} has cost-per-lead of $${costPerLead.toFixed(2)}, which is ${(costPerLead / avgCostPerLead).toFixed(1)}x higher than average`,
        impact: 'Optimize targeting or creative to reduce acquisition costs',
      });
    }

    // Highlight high-performing channels
    if (budgetShare < 0.3 && leadShare > 0.25) {
      insights.push({
        type: 'opportunity',
        channel: channel.channel,
        message: `${channel.channel} generates ${(leadShare * 100).toFixed(1)}% of leads with only ${(budgetShare * 100).toFixed(1)}% of budget`,
        impact: 'Consider increasing budget allocation for better ROI',
      });
    }

    // Low click rates
    if (clickRate < 0.02) {
      insights.push({
        type: 'warning',
        channel: channel.channel,
        message: `${channel.channel} has low click rate of ${(clickRate * 100).toFixed(2)}%`,
        impact: 'Improve ad creative or targeting to increase engagement',
      });
    }

    // High conversion rates
    if (conversionRate > 0.15) {
      insights.push({
        type: 'success',
        channel: channel.channel,
        message: `${channel.channel} has excellent conversion rate of ${(conversionRate * 100).toFixed(1)}%`,
        impact: 'Scale this channel for maximum growth potential',
      });
    }
  });

  return insights.slice(0, 6); // Limit to most important insights
}