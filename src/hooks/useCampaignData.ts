import { useState, useCallback } from 'react';
import { CampaignData } from '../types/campaign';
import { sampleData } from '../lib/data';

export function useCampaignData() {
  const [data, setData] = useState<CampaignData[]>(sampleData);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadData = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);

    try {
      const text = await file.text();
      const Papa = await import('papaparse');
      
      const result = Papa.parse<CampaignData>(text, {
        header: true,
        skipEmptyLines: true,
        transform: (value, field) => {
          if (['impressions', 'clicks', 'cost', 'leads'].includes(field as string)) {
            return parseFloat(value) || 0;
          }
          return value;
        },
      });

      if (result.errors.length > 0) {
        throw new Error('Error parsing CSV: ' + result.errors[0].message);
      }

      // Validate required columns
      const requiredColumns = ['channel', 'impressions', 'clicks', 'cost', 'leads'];
      const headers = Object.keys(result.data[0] || {});
      const missingColumns = requiredColumns.filter(col => !headers.includes(col));

      if (missingColumns.length > 0) {
        throw new Error(`Missing required columns: ${missingColumns.join(', ')}`);
      }

      // Validate data
      const validData = result.data.filter(row => 
        row.channel && 
        typeof row.impressions === 'number' && 
        typeof row.clicks === 'number' && 
        typeof row.cost === 'number' && 
        typeof row.leads === 'number'
      );

      if (validData.length === 0) {
        throw new Error('No valid data rows found');
      }

      setData(validData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload file');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const resetToSample = useCallback(() => {
    setData(sampleData);
    setError(null);
  }, []);

  return {
    data,
    isLoading,
    error,
    uploadData,
    resetToSample,
  };
}