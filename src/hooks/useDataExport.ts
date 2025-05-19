
import { useState } from 'react';
import { exportDataToFile, importDataFromFile, ExportOptions } from '@/utils/dataExport';

export const useDataExport = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [exportStats, setExportStats] = useState<{ 
    lastExport: Date | null,
    totalExports: number 
  }>({
    lastExport: null,
    totalExports: 0
  });
  
  /**
   * Export data to a local file
   */
  const exportData = async (options: ExportOptions) => {
    setIsExporting(true);
    try {
      const success = await exportDataToFile(options);
      
      if (success) {
        setExportStats(prev => ({
          lastExport: new Date(),
          totalExports: prev.totalExports + 1
        }));
      }
      
      return success;
    } finally {
      setIsExporting(false);
    }
  };
  
  /**
   * Import data from a previously exported file
   */
  const importData = async (file: File) => {
    setIsImporting(true);
    try {
      const count = await importDataFromFile(file);
      return count;
    } finally {
      setIsImporting(false);
    }
  };
  
  return {
    exportData,
    importData,
    isExporting,
    isImporting,
    exportStats
  };
};
