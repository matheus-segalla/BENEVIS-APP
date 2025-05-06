
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Search, UserPlus } from "lucide-react";
import { useData } from "@/context/DataContext";
import type { Customer } from "@/types/models";

type CreateAccountDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAccountCreated?: () => void;
};

const CreateAccountDialog: React.FC<CreateAccountDialogProps> = ({ 
  open, 
  onOpenChange,
  onAccountCreated
}) => {
  const { customers, fetchCustomers, createAccountForCustomer } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  
  useEffect(() => {
    if (open) {
      fetchCustomers();
      setSearchTerm("");
      setSelectedCustomerId(null);
    }
  }, [open, fetchCustomers]);
  
  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (customer.phone && customer.phone.includes(searchTerm))
  );

  const handleCreateAccount = async () => {
    if (!selectedCustomerId) return;
    
    setIsCreating(true);
    try {
      await createAccountForCustomer(selectedCustomerId);
      onAccountCreated?.();
      onOpenChange(false);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Abrir Conta para Cliente
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar cliente por nome ou telefone..."
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <ScrollArea className="h-[300px] rounded border p-2">
            {filteredCustomers.length === 0 ? (
              <div className="py-6 text-center text-muted-foreground">
                Nenhum cliente encontrado
              </div>
            ) : (
              <RadioGroup value={selectedCustomerId || ""} onValueChange={setSelectedCustomerId}>
                <div className="space-y-2">
                  {filteredCustomers.map((customer) => (
                    <div
                      key={customer.id}
                      className="flex items-center space-x-2 rounded-md border p-3 hover:bg-accent"
                    >
                      <RadioGroupItem value={customer.id} id={`customer-${customer.id}`} />
                      <Label
                        htmlFor={`customer-${customer.id}`}
                        className="flex flex-col cursor-pointer flex-1"
                      >
                        <span className="font-medium">{customer.name}</span>
                        <span className="text-sm text-muted-foreground">
                          {customer.phone || "Sem telefone"} • {customer.address || "Sem endereço"}
                        </span>
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            )}
          </ScrollArea>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleCreateAccount}
            disabled={!selectedCustomerId || isCreating}
          >
            {isCreating ? "Criando..." : "Abrir Conta"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateAccountDialog;
