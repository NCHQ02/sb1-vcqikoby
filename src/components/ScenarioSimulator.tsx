import React, { useState, useMemo } from 'react';
import { Settings, RefreshCw, TrendingUp, TrendingDown } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Slider } from './ui/slider';
import { Button } from './ui/button';
import { CampaignData, ScenarioAdjustment } from '../types/campaign';
import { formatCurrency, formatNumber } from '../lib/utils';

interface ScenarioSimulatorProps {
  data: CampaignData[];
}

export function ScenarioSimulator({ data }: ScenarioSimulatorProps) {
  const [adjustments, setAdjustments] = useState<Record<string, number>>(
    data.reduce((acc, item) => ({ ...acc, [item.channel]: 0 }), {})
  );

  const scenarioData = useMemo(() => {
    return data.map(item => {
      const budgetChange = adjustments[item.channel] / 100;
      const newBudget = item.cost * (1 + budgetChange);
      const newLeads = Math.round(item.leads * (1 + budgetChange * 0.8)); // Elasticity factor of 0.8
      const newCostPerLead = newLeads > 0 ? newBudget / newLeads : 0;

      return {
        channel: item.channel,
        budgetChange: adjustments[item.channel],
        currentBudget: item.cost,
        newBudget,
        currentLeads: item.leads,
        newLeads,
        currentCostPerLead: item.leads > 0 ? item.cost / item.leads : 0,
        newCostPerLead,
        budgetDiff: newBudget - item.cost,
        leadsDiff: newLeads - item.leads,
      } as ScenarioAdjustment & {
        currentBudget: number;
        currentLeads: number;
        currentCostPerLead: number;
        budgetDiff: number;
        leadsDiff: number;
      };
    });
  }, [data, adjustments]);

  const totals = useMemo(() => {
    const currentTotal = data.reduce((sum, item) => sum + item.cost, 0);
    const newTotal = scenarioData.reduce((sum, item) => sum + item.newBudget, 0);
    const currentLeadsTotal = data.reduce((sum, item) => sum + item.leads, 0);
    const newLeadsTotal = scenarioData.reduce((sum, item) => sum + item.newLeads, 0);

    return {
      currentBudget: currentTotal,
      newBudget: newTotal,
      budgetChange: newTotal - currentTotal,
      currentLeads: currentLeadsTotal,
      newLeads: newLeadsTotal,
      leadsChange: newLeadsTotal - currentLeadsTotal,
      currentCostPerLead: currentLeadsTotal > 0 ? currentTotal / currentLeadsTotal : 0,
      newCostPerLead: newLeadsTotal > 0 ? newTotal / newLeadsTotal : 0,
    };
  }, [data, scenarioData]);

  const handleSliderChange = (channel: string, value: number[]) => {
    setAdjustments(prev => ({
      ...prev,
      [channel]: value[0],
    }));
  };

  const resetAdjustments = () => {
    setAdjustments(data.reduce((acc, item) => ({ ...acc, [item.channel]: 0 }), {}));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-blue-600" />
            Budget Scenario Simulator
          </CardTitle>
          <CardDescription>
            Adjust budget allocations to see projected impact on lead generation and costs
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Budget Adjustment Controls */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Budget Adjustments</CardTitle>
            <Button variant="outline" size="sm" onClick={resetAdjustments}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Reset
            </Button>
          </div>
          <CardDescription>
            Use sliders to adjust budget allocation by percentage for each channel
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {data.map((item) => (
              <div key={item.channel} className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-900">{item.channel}</span>
                  <div className="text-sm">
                    <span className="text-gray-600">Current: {formatCurrency(item.cost)}</span>
                    <span className="mx-2">→</span>
                    <span className="font-medium">
                      {formatCurrency(item.cost * (1 + adjustments[item.channel] / 100))}
                    </span>
                  </div>
                </div>
                <div className="px-3">
                  <Slider
                    value={[adjustments[item.channel]]}
                    onValueChange={(value) => handleSliderChange(item.channel, value)}
                    min={-50}
                    max={100}
                    step={5}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>-50%</span>
                    <span className="font-medium">
                      {adjustments[item.channel] > 0 ? '+' : ''}{adjustments[item.channel]}%
                    </span>
                    <span>+100%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Scenario Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Summary Cards */}
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50">
          <CardHeader>
            <CardTitle className="text-blue-900">Projected Impact</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Total Budget:</span>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">
                    {formatCurrency(totals.newBudget)}
                  </div>
                  <div className={`text-sm flex items-center ${
                    totals.budgetChange >= 0 ? 'text-blue-600' : 'text-red-600'
                  }`}>
                    {totals.budgetChange >= 0 ? (
                      <TrendingUp className="h-3 w-3 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 mr-1" />
                    )}
                    {totals.budgetChange >= 0 ? '+' : ''}{formatCurrency(totals.budgetChange)}
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-700">Projected Leads:</span>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">
                    {formatNumber(totals.newLeads)}
                  </div>
                  <div className={`text-sm flex items-center ${
                    totals.leadsChange >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {totals.leadsChange >= 0 ? (
                      <TrendingUp className="h-3 w-3 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 mr-1" />
                    )}
                    {totals.leadsChange >= 0 ? '+' : ''}{formatNumber(totals.leadsChange)}
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-700">Avg Cost per Lead:</span>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">
                    {formatCurrency(totals.newCostPerLead)}
                  </div>
                  <div className={`text-sm ${
                    totals.newCostPerLead <= totals.currentCostPerLead ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {totals.newCostPerLead <= totals.currentCostPerLead ? '↓' : '↑'}
                    {formatCurrency(Math.abs(totals.newCostPerLead - totals.currentCostPerLead))}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Performance Comparison */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Comparison</CardTitle>
            <CardDescription>Current vs Projected metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2 text-sm font-medium text-gray-600">
                <span>Channel</span>
                <span className="text-center">Current</span>
                <span className="text-center">Projected</span>
              </div>
              {scenarioData.map((item) => (
                <div key={item.channel} className="grid grid-cols-3 gap-2 text-sm">
                  <span className="font-medium text-gray-900 truncate">{item.channel}</span>
                  <div className="text-center">
                    <div className="text-gray-700">{formatNumber(item.currentLeads)} leads</div>
                    <div className="text-xs text-gray-500">{formatCurrency(item.currentCostPerLead)}/lead</div>
                  </div>
                  <div className="text-center">
                    <div className={`font-medium ${
                      item.newLeads >= item.currentLeads ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {formatNumber(item.newLeads)} leads
                    </div>
                    <div className="text-xs text-gray-500">{formatCurrency(item.newCostPerLead)}/lead</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Comparison Table */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Scenario Analysis</CardTitle>
          <CardDescription>
            Complete breakdown of current vs projected performance by channel
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Channel</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Budget Change</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Current Budget</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">New Budget</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Current Leads</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Projected Leads</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Lead Change</th>
                </tr>
              </thead>
              <tbody>
                {scenarioData.map((item, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">{item.channel}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        item.budgetChange > 0 
                          ? 'bg-green-100 text-green-800' 
                          : item.budgetChange < 0 
                          ? 'bg-red-100 text-red-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {item.budgetChange > 0 ? '+' : ''}{item.budgetChange}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-gray-700">{formatCurrency(item.currentBudget)}</td>
                    <td className="py-3 px-4 text-right font-medium text-gray-900">{formatCurrency(item.newBudget)}</td>
                    <td className="py-3 px-4 text-right text-gray-700">{formatNumber(item.currentLeads)}</td>
                    <td className="py-3 px-4 text-right font-medium text-gray-900">{formatNumber(item.newLeads)}</td>
                    <td className="py-3 px-4 text-right">
                      <span className={`font-medium ${
                        item.leadsDiff > 0 ? 'text-green-600' : item.leadsDiff < 0 ? 'text-red-600' : 'text-gray-600'
                      }`}>
                        {item.leadsDiff > 0 ? '+' : ''}{formatNumber(item.leadsDiff)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}