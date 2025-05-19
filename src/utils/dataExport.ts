
import { toast } from "sonner";
import { localDB } from './indexedDB';

// Types for export configuration
export type ExportOptions = {
  entities: string[];
  fileName?: string;
  includeTimestamp?: boolean;
};

// Default entities to export
export const DEFAULT_ENTITIES = ['orders', 'customers', 'products', 'accounts'];

/**
 * Exports selected data to a local JSON file
 * @param options Configuration for the export
 * @returns Promise resolving to boolean indicating success
 */
export async function exportDataToFile(options: ExportOptions): Promise<boolean> {
  try {
    const { 
      entities = DEFAULT_ENTITIES, 
      fileName = 'sistema-exportacao',
      includeTimestamp = true 
    } = options;
    
    // Create data container
    const exportData: Record<string, any[]> = {};
    let totalItems = 0;
    
    // Collect data from each entity
    for (const entity of entities) {
      try {
        const entityData = await localDB.getAll(entity);
        exportData[entity] = entityData;
        totalItems += entityData.length;
        console.log(`Exportado ${entityData.length} itens de ${entity}`);
      } catch (error) {
        console.error(`Erro ao exportar ${entity}:`, error);
        // Continue with other entities even if one fails
      }
    }
    
    // Generate file name with timestamp if needed
    let finalFileName = fileName;
    if (includeTimestamp) {
      const now = new Date();
      const timestamp = `${now.getFullYear()}-${(now.getMonth()+1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}_${now.getHours().toString().padStart(2, '0')}-${now.getMinutes().toString().padStart(2, '0')}`;
      finalFileName = `${fileName}_${timestamp}`;
    }
    
    // Create and download file
    const dataJson = JSON.stringify(exportData, null, 2);
    const blob = new Blob([dataJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${finalFileName}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success(`Dados exportados com sucesso (${totalItems} itens)`, {
      description: `${entities.length} entidades foram salvas no arquivo ${finalFileName}.json`
    });
    
    return true;
  } catch (error) {
    console.error("Erro ao exportar dados:", error);
    toast.error("Falha ao exportar dados", { 
      description: error instanceof Error ? error.message : "Erro desconhecido" 
    });
    return false;
  }
}

/**
 * Imports data from a previously exported JSON file
 * @param file The file to import
 * @returns Promise resolving to number of imported items
 */
export async function importDataFromFile(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = async (event) => {
      try {
        if (!event.target?.result) {
          throw new Error("Falha ao ler arquivo");
        }
        
        const dataJson = event.target.result as string;
        const importedData = JSON.parse(dataJson) as Record<string, any[]>;
        let totalImported = 0;
        
        // Process each entity
        for (const [entity, items] of Object.entries(importedData)) {
          try {
            // Clear existing data if items exist
            if (items && items.length > 0) {
              // Handling different ID field names
              const idField = items[0].id ? 'id' : 
                             items[0].ID ? 'ID' : 
                             items[0]._id ? '_id' : 'id';
              
              // Insert imported items
              for (const item of items) {
                if (item && typeof item === 'object') {
                  await localDB.put(entity, item);
                  totalImported++;
                }
              }
              
              console.log(`Importado ${items.length} itens para ${entity}`);
            }
          } catch (entityError) {
            console.error(`Erro ao importar entidade ${entity}:`, entityError);
            // Continue with other entities
          }
        }
        
        toast.success(`Dados importados com sucesso`, {
          description: `${totalImported} itens foram restaurados no sistema`
        });
        
        resolve(totalImported);
      } catch (error) {
        console.error("Erro ao importar dados:", error);
        toast.error("Falha ao importar dados", { 
          description: error instanceof Error ? error.message : "Formato de arquivo inválido" 
        });
        reject(error);
      }
    };
    
    reader.onerror = () => {
      reject(new Error("Erro ao ler arquivo"));
    };
    
    reader.readAsText(file);
  });
}

/**
 * Creates a scheduled export task that will trigger at the specified time daily
 * Note: This depends on the app being open at the scheduled time
 * @param time Time to run export in 24h format (HH:MM)
 * @param options Export options
 * @returns Function to cancel the scheduled export
 */
export function scheduleExport(
  time: string, 
  options: Omit<ExportOptions, 'fileName'> & { folderPath?: string }
): () => void {
  // Parse time string (HH:MM)
  const [hours, minutes] = time.split(':').map(Number);
  
  const getMillisecondsUntilTime = (): number => {
    const now = new Date();
    const scheduledTime = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      hours,
      minutes
    );
    
    // If scheduled time has already passed today, schedule for tomorrow
    if (scheduledTime <= now) {
      scheduledTime.setDate(scheduledTime.getDate() + 1);
    }
    
    return scheduledTime.getTime() - now.getTime();
  };
  
  // Set up the timeout for the first run
  let timeoutId = setTimeout(async () => {
    runExport();
  }, getMillisecondsUntilTime());
  
  // Function to run the export and schedule next run
  const runExport = async () => {
    const { entities, folderPath } = options;
    const dateStr = new Date().toISOString().split('T')[0];
    
    // Generate unique name for automated backup
    const fileName = `backup_automatico_${dateStr}`;
    
    try {
      // Run the export
      await exportDataToFile({ 
        entities, 
        fileName,
        includeTimestamp: true 
      });
      
      console.log(`Exportação automática concluída: ${fileName}`);
      
      // If browser supports File System Access API (Chrome), try to save to specified folder
      if (folderPath && 'showDirectoryPicker' in window) {
        console.log('File System Access API está disponível, mas requer interação do usuário');
        // Note: File System Access API requires user interaction, so we can't automate this fully
        // Consider implementing a manual "Export to External Drive" button instead
      }
    } catch (error) {
      console.error("Erro na exportação automática:", error);
    }
    
    // Schedule next export for tomorrow
    timeoutId = setTimeout(runExport, 24 * 60 * 60 * 1000);
  };
  
  // Return function to cancel scheduled export
  return () => {
    clearTimeout(timeoutId);
  };
}
