
import React, { useState, useRef } from 'react';
import { useBackupSystem } from '@/hooks/useBackupSystem';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { formatBytes } from '@/utils/backupSystem';
import { Download, Trash2, UploadCloud, RefreshCw, Upload, AlertTriangle, Clock, CheckCircle, CloudOff } from 'lucide-react';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { format } from 'date-fns';

export interface BackupManagerProps {
  onClose?: () => void;
}

const BackupManager: React.FC<BackupManagerProps> = ({ onClose }) => {
  const {
    backups,
    isLoading,
    isRestoring,
    isCreating,
    loadBackups,
    createBackup,
    deleteBackup,
    exportBackup,
    importBackup,
    restoreBackup,
    cloudExportBackup
  } = useBackupSystem();

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showRestoreDialog, setShowRestoreDialog] = useState(false);
  const [backupName, setBackupName] = useState('');
  const [selectedBackupId, setSelectedBackupId] = useState<string | null>(null);
  const [includeOrders, setIncludeOrders] = useState(true);
  const [includeCustomers, setIncludeCustomers] = useState(true);
  const [includeProducts, setIncludeProducts] = useState(true);
  const [includeAccounts, setIncludeAccounts] = useState(true);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isOffline = useOfflineStatus();

  // Handle create backup
  const handleCreateBackup = async () => {
    const entities: string[] = [];
    if (includeOrders) entities.push('orders');
    if (includeCustomers) entities.push('customers');
    if (includeProducts) entities.push('products');
    if (includeAccounts) entities.push('accounts');
    
    if (entities.length === 0) {
      alert('Selecione pelo menos um tipo de dado para backup');
      return;
    }
    
    await createBackup(backupName || undefined, entities.length === 4 ? undefined : entities);
    setShowCreateDialog(false);
    setBackupName('');
  };

  // Handle restore backup
  const handleRestoreBackup = async () => {
    if (selectedBackupId) {
      const success = await restoreBackup(selectedBackupId);
      if (success) {
        setShowRestoreDialog(false);
      }
    }
  };

  // Handle import backup
  const handleImportFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      importBackup(file);
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Get backup type display
  const getBackupTypeDisplay = (type: 'auto' | 'manual') => {
    if (type === 'auto') {
      return <Badge variant="secondary" className="bg-blue-100 text-blue-800">Automático</Badge>;
    } else {
      return <Badge variant="outline" className="bg-green-100 text-green-800">Manual</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Sistema de Backup</h2>
          <p className="text-muted-foreground">Gerencie backups e restauração de dados</p>
        </div>
        
        <div className="flex gap-2">
          <Button
            onClick={() => setShowCreateDialog(true)}
            disabled={isCreating || isRestoring}
          >
            Criar Backup
          </Button>
          
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading || isRestoring}
          >
            <Upload className="mr-2 h-4 w-4" />
            Importar
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportFile}
              accept=".json"
              className="hidden"
            />
          </Button>
          
          <Button 
            variant="outline"
            onClick={() => loadBackups()}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {isOffline && (
        <Card className="bg-yellow-50 border-yellow-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-yellow-800 flex items-center">
              <CloudOff className="mr-2 h-5 w-5" />
              Modo Offline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-yellow-700">
              Você está no modo offline. As operações de backup permanecem disponíveis localmente, 
              mas o envio para a nuvem não estará disponível até que você se reconecte.
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Backups Disponíveis</CardTitle>
          <CardDescription>
            Total de {backups.length} backup{backups.length !== 1 ? 's' : ''} armazenado{backups.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner size="lg" />
            </div>
          ) : backups.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Nenhum backup encontrado</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setShowCreateDialog(true)}
              >
                Criar primeiro backup
              </Button>
            </div>
          ) : (
            <div className="border rounded-md">
              <Table>
                <TableCaption>Lista de backups disponíveis</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Tamanho</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {backups.map((backup) => (
                    <TableRow key={backup.id}>
                      <TableCell className="font-medium">{backup.name}</TableCell>
                      <TableCell>{format(new Date(backup.createdAt), 'dd/MM/yyyy HH:mm')}</TableCell>
                      <TableCell>{getBackupTypeDisplay(backup.type)}</TableCell>
                      <TableCell>{formatBytes(backup.size)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => {
                              setSelectedBackupId(backup.id);
                              setShowRestoreDialog(true);
                            }}
                            disabled={isRestoring}
                          >
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                          
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => exportBackup(backup.id)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          
                          {!isOffline && (
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => cloudExportBackup(backup.id)}
                              disabled={isOffline}
                            >
                              <UploadCloud className="h-4 w-4" />
                            </Button>
                          )}
                          
                          <Button
                            variant="destructive"
                            size="icon"
                            onClick={() => deleteBackup(backup.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Backup Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Criar Novo Backup</DialogTitle>
            <DialogDescription>
              Crie um backup manual dos dados do sistema
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="name">Nome do Backup</Label>
              <Input
                id="name"
                placeholder={`Backup Manual ${new Date().toLocaleString()}`}
                value={backupName}
                onChange={(e) => setBackupName(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Dados para Backup</Label>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="includeOrders" 
                    checked={includeOrders} 
                    onCheckedChange={(checked) => setIncludeOrders(!!checked)} 
                  />
                  <label
                    htmlFor="includeOrders"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Pedidos
                  </label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="includeCustomers" 
                    checked={includeCustomers} 
                    onCheckedChange={(checked) => setIncludeCustomers(!!checked)} 
                  />
                  <label
                    htmlFor="includeCustomers"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Clientes
                  </label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="includeProducts" 
                    checked={includeProducts} 
                    onCheckedChange={(checked) => setIncludeProducts(!!checked)} 
                  />
                  <label
                    htmlFor="includeProducts"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Produtos
                  </label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="includeAccounts" 
                    checked={includeAccounts} 
                    onCheckedChange={(checked) => setIncludeAccounts(!!checked)} 
                  />
                  <label
                    htmlFor="includeAccounts"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Contas de clientes
                  </label>
                </div>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>Cancelar</Button>
            <Button onClick={handleCreateBackup} disabled={isCreating}>
              {isCreating && <LoadingSpinner className="mr-2" />}
              Criar Backup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Restore Backup Dialog */}
      <Dialog open={showRestoreDialog} onOpenChange={setShowRestoreDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Restaurar Backup</DialogTitle>
            <DialogDescription>
              Esta ação substituirá os dados atuais pelos dados do backup. Esta operação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          
          <div className="bg-yellow-50 p-4 rounded-md border border-yellow-200 flex items-start">
            <AlertTriangle className="text-yellow-600 mt-0.5 mr-2 h-5 w-5 flex-shrink-0" />
            <p className="text-yellow-800 text-sm">
              Ao restaurar um backup, todos os dados atuais serão substituídos. Recomendamos criar um backup dos dados atuais antes de prosseguir.
            </p>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRestoreDialog(false)}>Cancelar</Button>
            <Button 
              variant="destructive" 
              onClick={handleRestoreBackup}
              disabled={isRestoring || !selectedBackupId}
            >
              {isRestoring && <LoadingSpinner className="mr-2" />}
              Confirmar Restauração
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BackupManager;
