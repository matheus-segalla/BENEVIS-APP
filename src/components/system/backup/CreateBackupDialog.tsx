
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
import { Checkbox } from "@/components/ui/checkbox";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

interface CreateBackupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateBackup: (name: string, entities: string[]) => Promise<void>;
  isCreating: boolean;
}

const CreateBackupDialog: React.FC<CreateBackupDialogProps> = ({
  open,
  onOpenChange,
  onCreateBackup,
  isCreating
}) => {
  const [backupName, setBackupName] = useState('');
  const [includeOrders, setIncludeOrders] = useState(true);
  const [includeCustomers, setIncludeCustomers] = useState(true);
  const [includeProducts, setIncludeProducts] = useState(true);
  const [includeAccounts, setIncludeAccounts] = useState(true);
  
  const handleCreate = async () => {
    const entities: string[] = [];
    if (includeOrders) entities.push('orders');
    if (includeCustomers) entities.push('customers');
    if (includeProducts) entities.push('products');
    if (includeAccounts) entities.push('accounts');
    
    if (entities.length === 0) {
      alert('Selecione pelo menos um tipo de dado para backup');
      return;
    }
    
    await onCreateBackup(backupName, entities);
    setBackupName('');
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleCreate} disabled={isCreating}>
            {isCreating && <LoadingSpinner className="mr-2" />}
            Criar Backup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateBackupDialog;
