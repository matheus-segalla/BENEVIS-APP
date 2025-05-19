
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Folder, Check, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

interface FolderSelectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onFolderSelected: (folderInfo: { name: string; remember: boolean }) => void;
}

const FolderSelectionDialog: React.FC<FolderSelectionDialogProps> = ({
  open,
  onOpenChange,
  onFolderSelected
}) => {
  const [folderName, setFolderName] = useState('');
  const [rememberFolder, setRememberFolder] = useState(true);
  const [isSelectingFolder, setIsSelectingFolder] = useState(false);

  // Check if File System Access API is available
  const isFileSystemApiAvailable = 'showDirectoryPicker' in window;

  const handleSelectFolder = async () => {
    if (!isFileSystemApiAvailable) {
      toast.error("Seu navegador não suporta a seleção de pastas");
      return;
    }
    
    try {
      setIsSelectingFolder(true);
      
      // @ts-ignore - TypeScript doesn't recognize File System Access API yet
      const dirHandle = await window.showDirectoryPicker({
        id: 'backupDir',
        mode: 'readwrite',
        startIn: 'documents'
      });
      
      setFolderName(dirHandle.name);
      
      // Store a reference to the folder if user wants to remember it
      if (rememberFolder) {
        try {
          // We can only store serializable data, not the actual handle
          localStorage.setItem('backup_folder_name', dirHandle.name);
          
          // New permissions API allows storing permissions
          if ('requestPermission' in dirHandle) {
            // @ts-ignore
            const permission = await dirHandle.requestPermission({ mode: 'readwrite' });
            localStorage.setItem('backup_folder_permission', permission);
          }
        } catch (e) {
          console.error("Error saving folder reference", e);
        }
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        console.error("Error selecting folder:", err);
        toast.error("Erro ao selecionar pasta");
      }
    } finally {
      setIsSelectingFolder(false);
    }
  };

  const handleConfirm = () => {
    if (!folderName) {
      toast.error("Por favor, selecione uma pasta primeiro");
      return;
    }
    
    onFolderSelected({ 
      name: folderName,
      remember: rememberFolder
    });
    
    onOpenChange(false);
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Selecionar pasta para backups</DialogTitle>
          <DialogDescription>
            Escolha uma pasta onde os backups serão salvos automaticamente
          </DialogDescription>
        </DialogHeader>
        
        {!isFileSystemApiAvailable && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 flex items-start gap-3 mb-4">
            <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div>
              <h4 className="text-sm font-medium text-yellow-800">Navegador não compatível</h4>
              <p className="text-sm text-yellow-700 mt-1">
                Seu navegador não suporta a API de acesso a arquivos necessária para seleção de pastas.
                Por favor, use Chrome, Edge ou outro navegador baseado em Chromium.
              </p>
            </div>
          </div>
        )}
        
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="folder">Pasta selecionada</Label>
            <div className="flex gap-2">
              <Input
                id="folder"
                value={folderName}
                placeholder="Nenhuma pasta selecionada"
                readOnly
                className="flex-1"
              />
              <Button 
                variant="outline" 
                onClick={handleSelectFolder}
                disabled={!isFileSystemApiAvailable || isSelectingFolder}
              >
                {isSelectingFolder ? (
                  <span className="flex items-center gap-1">Selecionando...</span>
                ) : (
                  <span className="flex items-center gap-1">
                    <Folder className="h-4 w-4" /> 
                    Selecionar
                  </span>
                )}
              </Button>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="remember">Lembrar esta pasta</Label>
              <p className="text-[0.8rem] text-muted-foreground">
                Use esta pasta para todos os backups futuros
              </p>
            </div>
            <Switch
              id="remember"
              checked={rememberFolder}
              onCheckedChange={setRememberFolder}
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button 
            onClick={handleConfirm} 
            disabled={!folderName}
            className="flex items-center gap-1"
          >
            <Check className="h-4 w-4" /> Confirmar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default FolderSelectionDialog;
