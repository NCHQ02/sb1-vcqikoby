import React, { useState, useEffect } from 'react';
import { Lightbulb, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { CampaignData, AIRecommendation, Insight } from '../types/campaign';
import { formatCurrency, formatNumber } from '../lib/utils';

interface AIRecommendationsProps {
  data: CampaignData[];
  insights: Insight[];
}

export function AIRecommendations({ data, insights }: AIRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateMockRecommendations = (campaignData: CampaignData[], campaignInsights: Insight[]): AIRecommendation[] => {
    const totalCost = campaignData.reduce((sum, item) => sum + item.cost, 0);
    const totalLeads = campaignData.reduce((sum, item) => sum + item.leads, 0);
    
    // Find the best and worst performing channels
    const channelPerformance = campaignData.map(item => ({
      ...item,
      costPerLead: item.leads > 0 ? item.cost / item.leads : Infinity,
      budgetShare: item.cost / totalCost,
      leadShare: item.leads / totalLeads,
    }));

    const bestChannel = channelPerformance.reduce((best, current) => 
      current.costPerLead < best.costPerLead ? current : best
    );

    const worstChannel = channelPerformance.reduce((worst, current) => 
      current.costPerLead > worst.costPerLead && current.costPerLead !== Infinity ? current : worst
    );

    const recommendations: AIRecommendation[] = [];

    // Budget reallocation recommendation
    if (worstChannel.costPerLead > bestChannel.costPerLead * 2) {
      recommendations.push({
        title: `Reallocate Budget from ${worstChannel.channel} to ${bestChannel.channel}`,
        description: `${worstChannel.channel} has a cost per lead of ${formatCurrency(worstChannel.costPerLead)}, which is ${(worstChannel.costPerLead / bestChannel.costPerLead).toFixed(1)}x higher than ${bestChannel.channel}. Consider reducing ${worstChannel.channel} budget by 25% and increasing ${bestChannel.channel} budget by 15%.`,
        expectedImpact: `Projected 18% improvement in overall ROI and +${Math.round(bestChannel.leads * 0.15)} additional leads`,
        priority: 'high',
      });
    }

    // Channel optimization recommendation
    const lowPerformingChannels = campaignInsights.filter(insight => insight.type === 'warning');
    if (lowPerformingChannels.length > 0) {
      const channel = lowPerformingChannels[0];
      recommendations.push({
        title: `Optimize ${channel.channel} Campaign Performance`,
        description: `${channel.message}. Implement A/B testing for ad creative, refine audience targeting, and consider adjusting bid strategies to improve efficiency.`,
        expectedImpact: 'Potential 25-30% reduction in cost per lead and improved conversion rates',
        priority: 'high',
      });
    }

    // Scale successful channels
    const highPerformingChannels = channelPerformance.filter(ch => 
      ch.budgetShare < 0.3 && ch.leadShare > 0.25
    );
    if (highPerformingChannels.length > 0) {
      const channel = highPerformingChannels[0];
      recommendations.push({
        title: `Scale High-Performing ${channel.channel} Campaigns`,
        description: `${channel.channel} is generating ${(channel.leadShare * 100).toFixed(1)}% of leads with only ${(channel.budgetShare * 100).toFixed(1)}% of budget. This indicates strong performance with room for expansion.`,
        expectedImpact: `Increasing budget by 40% could generate +${Math.round(channel.leads * 0.32)} leads with maintained efficiency`,
        priority: 'medium',
      });
    }

    // Cross-channel synergy recommendation
    const emailChannel = campaignData.find(ch => ch.channel.toLowerCase().includes('email'));
    const socialChannels = campaignData.filter(ch => 
      ch.channel.toLowerCase().includes('facebook') || 
      ch.channel.toLowerCase().includes('zalo') ||
      ch.channel.toLowerCase().includes('social')
    );

    if (emailChannel && socialChannels.length > 0) {
      recommendations.push({
        title: 'Implement Cross-Channel Nurturing Sequence',
        description: `Create a nurturing workflow that captures social media traffic (Facebook, Zalo) and transitions prospects into email sequences. This can improve conversion rates by engaging prospects across multiple touchpoints.`,
        expectedImpact: 'Expected 15-20% lift in lead conversion and improved customer lifetime value',
        priority: 'medium',
      });
    }

    // Budget efficiency recommendation
    if (totalCost > 5000) {
      recommendations.push({
        title: 'Implement Smart Budget Pacing Strategy',
        description: `With a total budget of ${formatCurrency(totalCost)}, implement automated budget pacing to ensure optimal spend distribution throughout campaign periods. Focus spend during peak performance hours and days.`,
        expectedImpact: 'Projected 12-15% improvement in budget efficiency and reduced wasted spend',
        priority: 'low',
      });
    }

    return recommendations.slice(0, 4); // Limit to top 4 recommendations
  };

  const generateRecommendations = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Simulate API call with mock data
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockRecommendations = generateMockRecommendations(data, insights);
      setRecommendations(mockRecommendations);
    } catch (err) {
      console.error('Error generating recommendations:', err);
      setError('Failed to generate AI recommendations. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (data.length > 0) {
      generateRecommendations();
    }
  }, [data, insights]);

  const getPriorityColor = (priority: AIRecommendation['priority']) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-orange-100 text-orange-800';
      case 'low':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-yellow-600" />
            AI-Powered Recommendations
          </CardTitle>
          <CardDescription>
            Upload campaign data to receive personalized optimization recommendations
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-yellow-600" />
                AI-Powered Recommendations
              </CardTitle>
              <CardDescription>
                Smart insights and optimization strategies based on your campaign data
              </CardDescription>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={generateRecommendations}
              disabled={isLoading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              {isLoading ? 'Analyzing...' : 'Refresh'}
            </Button>
          </div>
        </CardHeader>
      </Card>

      {isLoading && (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Analyzing Campaign Data</h3>
              <p className="text-gray-600">Our AI is processing your data to generate personalized recommendations...</p>
            </div>
          </CardContent>
        </Card>
      )}

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="flex items-center gap-3 py-4">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <div>
              <p className="text-red-800 font-medium">Unable to Generate Recommendations</p>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {recommendations.length > 0 && !isLoading && (
        <>
          {/* Campaign Summary for AI Context */}
          <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
            <CardHeader>
              <CardTitle className="text-orange-900">Campaign Analysis Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-gray-900">
                    {formatCurrency(data.reduce((sum, item) => sum + item.cost, 0))}
                  </div>
                  <div className="text-sm text-gray-600">Total Investment</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">
                    {formatNumber(data.reduce((sum, item) => sum + item.leads, 0))}
                  </div>
                  <div className="text-sm text-gray-600">Leads Generated</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{data.length}</div>
                  <div className="text-sm text-gray-600">Active Channels</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Recommendations */}
          <div className="grid gap-6">
            {recommendations.map((recommendation, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge className={getPriorityColor(recommendation.priority)}>
                          {recommendation.priority.toUpperCase()} PRIORITY
                        </Badge>
                        <span className="text-sm text-gray-500">Recommendation #{index + 1}</span>
                      </div>
                      <CardTitle className="text-xl text-gray-900">
                        {recommendation.title}
                      </CardTitle>
                    </div>
                    <Lightbulb className="h-6 w-6 text-yellow-500 flex-shrink-0 ml-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Analysis & Strategy:</h4>
                      <p className="text-gray-700 leading-relaxed">
                        {recommendation.description}
                      </p>
                    </div>
                    
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
                        <TrendingUp className="h-4 w-4" />
                        Expected Impact:
                      </h4>
                      <p className="text-blue-800">
                        {recommendation.expectedImpact}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Implementation Guide */}
          <Card className="bg-gradient-to-r from-green-50 to-teal-50 border-green-200">
            <CardHeader>
              <CardTitle className="text-green-900">Next Steps</CardTitle>
              <CardDescription className="text-green-700">
                Prioritized action plan for implementing these recommendations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-red-600 text-white text-sm flex items-center justify-center font-bold">1</div>
                  <div>
                    <p className="font-medium text-gray-900">Address High Priority Items First</p>
                    <p className="text-sm text-gray-600">Focus on recommendations that can deliver immediate impact to campaign performance</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-orange-600 text-white text-sm flex items-center justify-center font-bold">2</div>
                  <div>
                    <p className="font-medium text-gray-900">Test Changes Gradually</p>
                    <p className="text-sm text-gray-600">Implement budget adjustments in 10-15% increments to monitor performance impact</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white text-sm flex items-center justify-center font-bold">3</div>
                  <div>
                    <p className="font-medium text-gray-900">Monitor and Iterate</p>
                    <p className="text-sm text-gray-600">Track performance metrics weekly and refine strategies based on results</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

// Import TrendingUp for the expected impact section
import { TrendingUp } from 'lucide-react';