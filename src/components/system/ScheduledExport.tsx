
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { DEFAULT_ENTITIES, scheduleExport } from '@/utils/dataExport';
import { Clock, Folder, AlertTriangle } from 'lucide-react';
import { isDeviceAuthorized } from '@/utils/backup/deviceAuth';

const BACKUP_TIME_KEY = 'backup_scheduled_time';
const BACKUP_ENABLED_KEY = 'backup_scheduled_enabled'; 
const BACKUP_FOLDER_KEY = 'backup_folder_name';

const ScheduledExport: React.FC = () => {
  const [isEnabled, setIsEnabled] = useState(false);
  const [scheduledTime, setScheduledTime] = useState('02:00'); // Default to 2:00 AM
  const [cancelScheduled, setCancelScheduled] = useState<null | (() => void)>(null);
  const [showFolderNotice, setShowFolderNotice] = useState(false);
  const [folderName, setFolderName] = useState<string | null>(null);
  const isAuthorized = isDeviceAuthorized();
  
  // Load saved preferences
  useEffect(() => {
    const savedTime = localStorage.getItem(BACKUP_TIME_KEY);
    const savedEnabled = localStorage.getItem(BACKUP_ENABLED_KEY);
    const savedFolder = localStorage.getItem(BACKUP_FOLDER_KEY);
    
    if (savedTime) {
      setScheduledTime(savedTime);
    }
    
    if (savedEnabled === 'true') {
      setIsEnabled(true);
    }
    
    if (savedFolder) {
      setFolderName(savedFolder);
    }
    
    // Check if File System Access API is available
    setShowFolderNotice('showDirectoryPicker' in window);
  }, []);
  
  // Setup or cancel scheduled export when settings change
  useEffect(() => {
    // Cancel any existing scheduled export
    if (cancelScheduled) {
      cancelScheduled();
      setCancelScheduled(null);
    }
    
    // If enabled, setup new scheduled export
    if (isEnabled && isAuthorized) {
      // Save preferences
      localStorage.setItem(BACKUP_TIME_KEY, scheduledTime);
      localStorage.setItem(BACKUP_ENABLED_KEY, 'true');
      
      // Schedule export
      const cancel = scheduleExport(scheduledTime, {
        entities: DEFAULT_ENTITIES
      });
      
      setCancelScheduled(() => cancel);
      
      toast.success("Backup automático agendado", {
        description: `Será executado diariamente às ${scheduledTime}`
      });
    } else {
      localStorage.setItem(BACKUP_ENABLED_KEY, 'false');
    }
    
    // Cleanup on unmount
    return () => {
      if (cancelScheduled) {
        cancelScheduled();
      }
    };
  }, [isEnabled, scheduledTime, isAuthorized]);
  
  const handleToggleEnabled = (checked: boolean) => {
    if (checked && !isAuthorized) {
      toast.error("Este dispositivo não está autorizado para backups automáticos");
      return;
    }
    setIsEnabled(checked);
  };
  
  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setScheduledTime(e.target.value);
  };
  
  const handleSelectFolder = async () => {
    if ('showDirectoryPicker' in window) {
      try {
        // Show folder picker
        // @ts-ignore - TypeScript doesn't recognize the File System Access API yet
        const dirHandle = await window.showDirectoryPicker({
          mode: 'readwrite',
          startIn: 'documents'
        });
        
        // Store folder name in localStorage
        setFolderName(dirHandle.name);
        localStorage.setItem(BACKUP_FOLDER_KEY, dirHandle.name);
        
        toast.success("Pasta selecionada para backups", {
          description: "Os backups diários serão salvos nesta pasta."
        });
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          console.error("Error selecting directory:", error);
          toast.error("Erro ao selecionar pasta");
        }
      }
    } else {
      toast.error("Seu navegador não suporta a seleção de pastas");
    }
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Backup Automático</CardTitle>
        <CardDescription>
          Configure backups automáticos diários para seus dados
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!isAuthorized && (
          <div className="bg-yellow-50 p-3 rounded-md border border-yellow-200">
            <h3 className="flex items-center font-medium text-yellow-800">
              <AlertTriangle className="mr-2 h-4 w-4" />
              Dispositivo não autorizado
            </h3>
            <p className="text-sm text-yellow-700 mt-1">
              Este dispositivo não está autorizado para backups automáticos.
              Apenas o dispositivo principal pode agendar e executar backups automáticos.
            </p>
          </div>
        )}
      
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <h3 className="font-medium">Backup automático diário</h3>
            <p className="text-sm text-muted-foreground">
              Exporta seus dados automaticamente no horário especificado
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Switch 
              checked={isEnabled}
              onCheckedChange={handleToggleEnabled}
              id="backup-enabled"
              disabled={!isAuthorized}
            />
            <Label htmlFor="backup-enabled">
              {isEnabled ? 'Ativado' : 'Desativado'}
            </Label>
          </div>
        </div>
        
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="scheduled-time">Horário do backup</Label>
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4" />
              <Input
                id="scheduled-time"
                type="time"
                value={scheduledTime}
                onChange={handleTimeChange}
                disabled={!isEnabled || !isAuthorized}
              />
            </div>
          </div>
          
          {showFolderNotice && (
            <div className="space-y-2">
              <Label htmlFor="backup-folder">Pasta para backups</Label>
              <div className="flex gap-2">
                <Input 
                  id="backup-folder"
                  value={folderName || ''}
                  placeholder="Nenhuma pasta selecionada"
                  readOnly
                  className="flex-1"
                />
                <Button 
                  variant="outline" 
                  onClick={handleSelectFolder}
                  disabled={!isEnabled || !isAuthorized}
                >
                  <Folder className="mr-2 h-4 w-4" />
                  Selecionar
                </Button>
              </div>
            </div>
          )}
        </div>
        
        <div className="bg-blue-50 p-3 rounded-md border border-blue-100">
          <h3 className="font-medium text-blue-800">Observações</h3>
          <ul className="text-sm space-y-1 list-disc pl-5 text-blue-700 mt-1">
            <li>O backup automático só funciona quando o aplicativo está aberto</li>
            <li>Recomendamos selecionar um horário em que você normalmente utiliza o sistema</li>
            <li>Para maior segurança, configure uma pasta em um HD externo</li>
            <li>Backups automáticos incluem todos os seus dados: pedidos, produtos, clientes e contas</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default ScheduledExport;
