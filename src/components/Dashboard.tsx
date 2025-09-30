import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, Users, Target, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { CampaignData, CampaignMetrics } from '../types/campaign';
import { formatCurrency, formatNumber, formatPercentage } from '../lib/utils';
import { calculateClickRate, calculateConversionRate } from '../lib/data';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';

interface DashboardProps {
  data: CampaignData[];
  metrics: CampaignMetrics;
}

export function Dashboard({ data, metrics }: DashboardProps) {
  const chartData = data.map(item => ({
    channel: item.channel,
    cost: item.cost,
    leads: item.leads,
    costPerLead: item.leads > 0 ? item.cost / item.leads : 0,
    clickRate: formatPercentage(calculateClickRate(item.clicks, item.impressions)),
    conversionRate: formatPercentage(calculateConversionRate(item.leads, item.clicks)),
    impressions: item.impressions,
    clicks: item.clicks,
  }));

  const performanceData = data.map(item => ({
    channel: item.channel.replace(' ', '\n'),
    'Cost Per Lead': item.leads > 0 ? (item.cost / item.leads) : 0,
    'Conversion Rate': calculateConversionRate(item.leads, item.clicks) * 100,
  }));

  return (
    <div className="space-y-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-r from-blue-50 to-blue-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Spend</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{formatCurrency(metrics.totalCost)}</div>
            <p className="text-xs text-gray-600 mt-1">Across all channels</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-green-50 to-green-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Leads</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{formatNumber(metrics.totalLeads)}</div>
            <p className="text-xs text-gray-600 mt-1">Generated leads</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-50 to-purple-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Avg Cost/Lead</CardTitle>
            <Target className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{formatCurrency(metrics.avgCostPerLead)}</div>
            <p className="text-xs text-gray-600 mt-1">Average acquisition cost</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-orange-50 to-orange-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Campaign ROI</CardTitle>
            {metrics.roi > 5 ? <TrendingUp className="h-4 w-4 text-orange-600" /> : <TrendingDown className="h-4 w-4 text-orange-600" />}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{metrics.roi.toFixed(1)}%</div>
            <p className="text-xs text-gray-600 mt-1">Return on investment</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              Budget Allocation by Channel
            </CardTitle>
            <CardDescription>
              Campaign spending distribution across marketing channels
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="channel" 
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    interval={0}
                    fontSize={12}
                  />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="cost" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Performance Comparison
            </CardTitle>
            <CardDescription>
              Cost per lead vs conversion rate by channel
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="channel" 
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    interval={0}
                    fontSize={12}
                  />
                  <YAxis yAxisId="left" orientation="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="Cost Per Lead" fill="#7c3aed" name="Cost Per Lead ($)" />
                  <Line 
                    yAxisId="right" 
                    type="monotone" 
                    dataKey="Conversion Rate" 
                    stroke="#10b981" 
                    strokeWidth={3}
                    name="Conversion Rate (%)"
                    dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Performance Table */}
      <Card>
        <CardHeader>
          <CardTitle>Channel Performance Details</CardTitle>
          <CardDescription>
            Comprehensive view of each marketing channel's performance metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Channel</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Impressions</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Clicks</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Click Rate</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Leads</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Conv. Rate</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Cost</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Cost/Lead</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">{item.channel}</td>
                    <td className="py-3 px-4 text-right text-gray-700">{formatNumber(item.impressions)}</td>
                    <td className="py-3 px-4 text-right text-gray-700">{formatNumber(item.clicks)}</td>
                    <td className="py-3 px-4 text-right text-gray-700">
                      {formatPercentage(calculateClickRate(item.clicks, item.impressions))}
                    </td>
                    <td className="py-3 px-4 text-right text-gray-700">{formatNumber(item.leads)}</td>
                    <td className="py-3 px-4 text-right text-gray-700">
                      {formatPercentage(calculateConversionRate(item.leads, item.clicks))}
                    </td>
                    <td className="py-3 px-4 text-right text-gray-700">{formatCurrency(item.cost)}</td>
                    <td className="py-3 px-4 text-right font-medium text-gray-900">
                      {formatCurrency(item.leads > 0 ? item.cost / item.leads : 0)}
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