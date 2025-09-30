import React from 'react';
import { FileUp as FileUpload, BarChart3, Zap, Settings, Lightbulb } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { DataUpload } from './components/DataUpload';
import { Dashboard } from './components/Dashboard';
import { Insights } from './components/Insights';
import { ScenarioSimulator } from './components/ScenarioSimulator';
import { AIRecommendations } from './components/AIRecommendations';
import { useCampaignData } from './hooks/useCampaignData';
import { calculateMetrics } from './lib/data';
import { generateInsights } from './lib/insights';

function App() {
  const { data, isLoading, error, uploadData, resetToSample } = useCampaignData();
  const metrics = calculateMetrics(data);
  const insights = generateInsights(data);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Campaign Intelligence Dashboard
              </h1>
              <p className="mt-2 text-gray-600">
                Optimize your marketing campaigns with AI-powered insights and predictive analytics
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-blue-50 px-4 py-2 rounded-lg">
                <span className="text-blue-700 font-medium">MVP</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="upload" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-fit lg:grid-cols-5">
            <TabsTrigger value="upload" className="flex items-center gap-2">
              <FileUpload className="h-4 w-4" />
              <span className="hidden sm:inline">Upload Data</span>
            </TabsTrigger>
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="insights" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              <span className="hidden sm:inline">Insights</span>
            </TabsTrigger>
            <TabsTrigger value="scenarios" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Scenarios</span>
            </TabsTrigger>
            <TabsTrigger value="recommendations" className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4" />
              <span className="hidden sm:inline">AI Recs</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="space-y-6">
            <DataUpload
              onFileUpload={uploadData}
              onResetToSample={resetToSample}
              isLoading={isLoading}
              error={error}
            />
          </TabsContent>

          <TabsContent value="dashboard" className="space-y-6">
            <Dashboard data={data} metrics={metrics} />
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            <Insights insights={insights} />
          </TabsContent>

          <TabsContent value="scenarios" className="space-y-6">
            <ScenarioSimulator data={data} />
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-6">
            <AIRecommendations data={data} insights={insights} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

export default App;