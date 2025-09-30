import React from 'react';
import { Zap, AlertTriangle, TrendingUp, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Insight } from '../types/campaign';

interface InsightsProps {
  insights: Insight[];
}

export function Insights({ insights }: InsightsProps) {
  const getInsightIcon = (type: Insight['type']) => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-orange-600" />;
      case 'opportunity':
        return <TrendingUp className="h-5 w-5 text-blue-600" />;
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      default:
        return <Zap className="h-5 w-5 text-purple-600" />;
    }
  };

  const getInsightBadgeVariant = (type: Insight['type']) => {
    switch (type) {
      case 'warning':
        return 'destructive' as const;
      case 'opportunity':
        return 'default' as const;
      case 'success':
        return 'secondary' as const;
      default:
        return 'outline' as const;
    }
  };

  const getInsightBadgeText = (type: Insight['type']) => {
    switch (type) {
      case 'warning':
        return 'Attention Needed';
      case 'opportunity':
        return 'Growth Opportunity';
      case 'success':
        return 'Performing Well';
      default:
        return 'Insight';
    }
  };

  if (insights.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-purple-600" />
            Campaign Insights
          </CardTitle>
          <CardDescription>
            No insights available. Upload campaign data to see automated analysis.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-purple-600" />
            Automated Campaign Insights
          </CardTitle>
          <CardDescription>
            AI-powered analysis of your campaign performance with actionable recommendations
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid gap-4">
        {insights.map((insight, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 mt-1">
                  {getInsightIcon(insight.type)}
                </div>
                <div className="flex-grow min-w-0">
                  <div className="flex items-center gap-3 mb-3">
                    <Badge variant={getInsightBadgeVariant(insight.type)}>
                      {getInsightBadgeText(insight.type)}
                    </Badge>
                    <span className="text-sm font-medium text-gray-600">
                      {insight.channel}
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {insight.message}
                  </h3>
                  
                  <p className="text-gray-700 leading-relaxed">
                    <span className="font-medium">Recommended Action: </span>
                    {insight.impact}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Summary Card */}
      <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
        <CardHeader>
          <CardTitle className="text-purple-900">Analysis Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {insights.filter(i => i.type === 'warning').length}
              </div>
              <div className="text-sm text-gray-600">Issues Found</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {insights.filter(i => i.type === 'opportunity').length}
              </div>
              <div className="text-sm text-gray-600">Opportunities</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {insights.filter(i => i.type === 'success').length}
              </div>
              <div className="text-sm text-gray-600">Top Performers</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}