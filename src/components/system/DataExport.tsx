
import React, { useState, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Download, Upload, Clock, FileQuestion } from 'lucide-react';
import { useDataExport } from '@/hooks/useDataExport';
import { DEFAULT_ENTITIES } from '@/utils/dataExport';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { toast } from 'sonner';
import { previewBackupFromFile } from '@/utils/backup/importExport';
import ViewBackupDialog from './backup/ViewBackupDialog';

const DataExport: React.FC = () => {
  const { exportData, importData, isExporting, isImporting } = useDataExport();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewInputRef = useRef<HTMLInputElement>(null);
  const isOffline = useOfflineStatus();
  
  // State for entity selection
  const [selectedEntities, setSelectedEntities] = useState<string[]>(DEFAULT_ENTITIES);
  const [previewBackup, setPreviewBackup] = useState<any>(null);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);

  const handleEntityToggle = (entity: string, checked: boolean) => {
    if (checked) {
      setSelectedEntities(prev => [...prev, entity]);
    } else {
      setSelectedEntities(prev => prev.filter(e => e !== entity));
    }
  };
  
  const handleExport = async () => {
    if (selectedEntities.length === 0) {
      alert('Selecione pelo menos um tipo de dado para exportar');
      return;
    }
    
    await exportData({
      entities: selectedEntities,
      fileName: 'sistema-backup',
      includeTimestamp: true
    });
  };
  
  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      await importData(file);
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };
  
  const handlePreviewFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const backup = await previewBackupFromFile(file);
        setPreviewBackup(backup);
        setShowPreviewDialog(true);
      } catch (error) {
        console.error("Error previewing backup:", error);
        toast.error("Erro ao visualizar backup");
      }
      // Reset input
      if (previewInputRef.current) {
        previewInputRef.current.value = '';
      }
    }
  };
  
  const handleRestoreSelected = async (entities: string[]) => {
    if (previewBackup && entities.length > 0) {
      try {
        // Mock restoration for now
        toast.success(`${entities.length} entidades restauradas com sucesso`);
        setShowPreviewDialog(false);
        return true;
      } catch (error) {
        console.error("Error restoring selected entities:", error);
        toast.error("Erro ao restaurar entidades selecionadas");
        return false;
      }
    }
    return false;
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Exportação de Dados</CardTitle>
        <CardDescription>
          Exporte seus dados para um arquivo local ou restaure a partir de um backup
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {isOffline && (
          <div className="bg-yellow-50 p-3 rounded-md border border-yellow-200 mb-4">
            <h3 className="font-medium flex items-center text-yellow-800">
              <Clock className="mr-2 h-5 w-5" />
              Modo Offline
            </h3>
            <p className="text-sm text-yellow-700">
              Você está trabalhando no modo offline. A exportação de dados permitirá salvar
              seu trabalho localmente.
            </p>
          </div>
        )}
        
        <div>
          <h3 className="font-medium mb-3">Selecione os dados para exportar:</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="orders" 
                checked={selectedEntities.includes('orders')}
                onCheckedChange={(checked) => handleEntityToggle('orders', !!checked)}
              />
              <Label htmlFor="orders">Pedidos</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="customers" 
                checked={selectedEntities.includes('customers')}
                onCheckedChange={(checked) => handleEntityToggle('customers', !!checked)}
              />
              <Label htmlFor="customers">Clientes</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="products" 
                checked={selectedEntities.includes('products')}
                onCheckedChange={(checked) => handleEntityToggle('products', !!checked)}
              />
              <Label htmlFor="products">Produtos</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="accounts" 
                checked={selectedEntities.includes('accounts')}
                onCheckedChange={(checked) => handleEntityToggle('accounts', !!checked)}
              />
              <Label htmlFor="accounts">Contas</Label>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <Button 
            onClick={handleExport}
            disabled={isExporting || selectedEntities.length === 0}
            className="flex-1"
          >
            <Download className="mr-2 h-4 w-4" />
            {isExporting ? 'Exportando...' : 'Exportar Dados'}
          </Button>
          
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={isImporting}
            className="flex-1"
          >
            <Upload className="mr-2 h-4 w-4" />
            {isImporting ? 'Importando...' : 'Importar Backup'}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportFile}
              accept=".json"
              className="hidden"
            />
          </Button>
          
          <Button
            variant="secondary"
            onClick={() => previewInputRef.current?.click()}
            className="flex-1"
          >
            <FileQuestion className="mr-2 h-4 w-4" />
            Visualizar Backup
            <input
              type="file"
              ref={previewInputRef}
              onChange={handlePreviewFile}
              accept=".json"
              className="hidden"
            />
          </Button>
        </div>
        
        <div className="bg-slate-50 p-4 rounded-md border border-slate-200">
          <h3 className="font-medium mb-2">Informações importantes</h3>
          <ul className="text-sm space-y-1 list-disc pl-5 text-slate-700">
            <li>Os dados exportados são salvos como um arquivo .json</li>
            <li>Salve seus backups em um HD externo ou nuvem para maior segurança</li>
            <li>Recomendamos fazer exportações regulares, especialmente após grandes alterações</li>
            <li>A restauração a partir de um backup substituirá dados existentes</li>
            <li>Use a opção "Visualizar Backup" para ver o conteúdo sem restaurar</li>
          </ul>
        </div>
        
        {/* Preview Dialog */}
        <ViewBackupDialog
          open={showPreviewDialog}
          onOpenChange={setShowPreviewDialog}
          backup={previewBackup}
          onRestoreSelected={handleRestoreSelected}
        />
      </CardContent>
    </Card>
  );
};

export default DataExport;
