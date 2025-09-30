import React, { useCallback } from 'react';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface DataUploadProps {
  onFileUpload: (file: File) => void;
  onResetToSample: () => void;
  isLoading: boolean;
  error: string | null;
}

export function DataUpload({ onFileUpload, onResetToSample, isLoading, error }: DataUploadProps) {
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const files = Array.from(e.dataTransfer.files);
      const csvFile = files.find(file => file.type === 'text/csv' || file.name.endsWith('.csv'));
      
      if (csvFile) {
        onFileUpload(csvFile);
      }
    },
    [onFileUpload]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onFileUpload(file);
      }
    },
    [onFileUpload]
  );

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  return (
    <div className="space-y-6">
      <Card className="border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-blue-600" />
            Upload Campaign Data
          </CardTitle>
          <CardDescription>
            Upload your campaign performance data in CSV format with required columns
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:bg-gray-50 transition-colors cursor-pointer"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={() => document.getElementById('file-input')?.click()}
          >
            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">
              Drop your CSV file here, or click to browse
            </p>
            <p className="text-sm text-gray-600 mb-4">
              Supports CSV files up to 10MB
            </p>
            <Button disabled={isLoading}>
              {isLoading ? 'Processing...' : 'Choose File'}
            </Button>
            <input
              id="file-input"
              type="file"
              accept=".csv"
              onChange={handleFileInput}
              className="hidden"
            />
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <p className="text-red-800">{error}</p>
            </div>
          )}

          <div className="mt-6">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Required CSV Columns:</h4>
            <div className="flex flex-wrap gap-2">
              {['channel', 'impressions', 'clicks', 'cost', 'leads'].map((column) => (
                <Badge key={column} variant="secondary">
                  {column}
                </Badge>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium text-gray-900">No data file?</h4>
                <p className="text-sm text-gray-600">Start with our sample dataset</p>
              </div>
              <Button variant="outline" onClick={onResetToSample}>
                Use Sample Data
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Sample Data Format</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-50 p-4 rounded-lg font-mono text-sm overflow-x-auto">
            <div className="whitespace-pre">
{`channel,impressions,clicks,cost,leads
Google Ads,50000,2500,1200,300
Facebook Ads,80000,3000,2800,250
Zalo OA,20000,800,1500,100
Email,15000,600,400,120
CRM Retarget,10000,500,300,90`}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}