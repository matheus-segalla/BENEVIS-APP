
import { toast } from "sonner";

// Types for export configuration
export type ExportOptions = {
  entities: string[];
  fileName?: string;
  includeTimestamp?: boolean;
};

// Default entities to export
export const DEFAULT_ENTITIES = ['orders', 'customers', 'products', 'accounts'];

/**
 * Simplified stub for exportDataToFile that just shows a message
 * This is a placeholder to maintain API compatibility
 */
export async function exportDataToFile(options: ExportOptions): Promise<boolean> {
  toast.info("Funcionalidade de exportação desativada");
  console.log("Exportação desativada:", options);
  return false;
}

/**
 * Simplified stub for importDataFromFile that just shows a message
 * This is a placeholder to maintain API compatibility
 */
export async function importDataFromFile(file: File): Promise<number> {
  toast.info("Funcionalidade de importação desativada");
  console.log("Importação desativada para arquivo:", file.name);
  return 0;
}

/**
 * Simplified stub for scheduleExport that just returns a no-op function
 * This is a placeholder to maintain API compatibility
 */
export function scheduleExport(
  time: string, 
  options: Omit<ExportOptions, 'fileName'> & { folderPath?: string }
): () => void {
  toast.info("Agendamento de exportação desativado");
  console.log("Agendamento desativado:", time, options);
  return () => {};
}
