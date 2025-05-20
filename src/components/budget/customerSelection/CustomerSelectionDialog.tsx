
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertTriangle } from "lucide-react";
import { useData } from "@/context/DataContext";
import type { Customer } from "@/types/models";
import CustomerSelectionOptions from "./CustomerSelectionOptions";
import CustomerSearchResults from "./CustomerSearchResults";

export interface CustomerSelectionDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  budgetCustomer: {
    name: string;
    phone: string;
    address: string;
  };
  onCustomerSelected: (selectedCustomer: Customer | null, useNewCustomer?: boolean) => void;
}

const CustomerSelectionDialog: React.FC<CustomerSelectionDialogProps> = ({
  isOpen,
  onOpenChange,
  budgetCustomer,
  onCustomerSelected
}) => {
  const { customers } = useData();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [useNewCustomer, setUseNewCustomer] = useState(false);

  // Reset state when dialog opens
  useEffect(() => {
    if (isOpen) {
      setSearchQuery("");
      setSelectedCustomer(null);
      setUseNewCustomer(false);
    }
  }, [isOpen]);

  // Filter customers based on search query
  const filteredCustomers = searchQuery
    ? customers.filter(
        customer =>
          customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (customer.phone && customer.phone.includes(searchQuery)) ||
          (customer.email && customer.email.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : customers;

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setSelectedCustomer(null);
  };

  const handleSelectCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setUseNewCustomer(false);
  };

  const handleChooseNewCustomer = () => {
    setSelectedCustomer(null);
    setUseNewCustomer(true);
  };

  const handleConfirm = () => {
    onCustomerSelected(selectedCustomer, useNewCustomer);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Selecionar Cliente para Pedido</h2>
          
          <div className="bg-yellow-50 p-3 rounded border border-yellow-200 flex items-start space-x-2">
            <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-yellow-800">Informações do cliente no orçamento:</p>
              <p className="text-yellow-700">
                Nome: {budgetCustomer.name}<br />
                Telefone: {budgetCustomer.phone}<br />
                Endereço: {budgetCustomer.address}
              </p>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="search">Buscar cliente existente</Label>
            <Input
              id="search"
              placeholder="Digite nome, telefone ou email"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>
          
          <CustomerSelectionOptions
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            selectedCustomer={selectedCustomer}
            useNewCustomer={useNewCustomer}
            onChooseNewCustomer={handleChooseNewCustomer}
          />
          
          {searchQuery && filteredCustomers.length > 0 && (
            <CustomerSearchResults
              customers={filteredCustomers}
              selectedCustomerId={selectedCustomer?.id || ''}
              onSelectCustomer={handleSelectCustomer}
            />
          )}
          
          <div className="flex justify-end space-x-2 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleConfirm}
              disabled={!selectedCustomer && !useNewCustomer}
            >
              Confirmar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CustomerSelectionDialog;
