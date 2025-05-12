
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useCustomers } from "@/hooks/useCustomers";
import { Customer } from "@/types/models";
import CustomerSelectionOptions from "./CustomerSelectionOptions";
import CustomerSearchResults from "./CustomerSearchResults";
import CustomerForm from "@/components/customers/CustomerForm";

type CustomerSelectionDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  budgetCustomer: {
    name: string;
    phone: string;
    address: string;
  };
  onCustomerSelected: (customer: Customer | null, useNewCustomer: boolean) => void;
};

const CustomerSelectionDialog: React.FC<CustomerSelectionDialogProps> = ({
  isOpen,
  onOpenChange,
  budgetCustomer,
  onCustomerSelected,
}) => {
  const { customers, fetchCustomers } = useCustomers();
  const [isCreatingNewCustomer, setIsCreatingNewCustomer] = useState(false);
  const [selectedOption, setSelectedOption] = useState<"existing" | "budget" | "new">("budget");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [searchResults, setSearchResults] = useState<Customer[]>([]);

  // Reset state when dialog opens
  useEffect(() => {
    if (isOpen) {
      setIsCreatingNewCustomer(false);
      setSelectedOption("budget");
      setSelectedCustomer(null);
      
      // Find similar customers by phone number first
      const similarByPhone = customers.filter(
        c => c.phone && budgetCustomer.phone && 
        c.phone.replace(/\D/g, '') === budgetCustomer.phone.replace(/\D/g, '')
      );
      
      // If we found a match by phone, check if name is similar too
      const exactMatch = similarByPhone.find(
        c => c.name.toLowerCase() === budgetCustomer.name.toLowerCase()
      );
      
      // If we found an exact match, auto-select it
      if (exactMatch) {
        setSelectedCustomer(exactMatch);
        setSelectedOption("existing");
      }
      
      // Always show similar customers
      const similar = customers.filter(c => {
        // Phone match is stronger indicator
        const phoneMatch = c.phone && budgetCustomer.phone && 
          c.phone.replace(/\D/g, '').includes(budgetCustomer.phone.replace(/\D/g, ''));
          
        // Name partial match
        const nameMatch = c.name.toLowerCase().includes(budgetCustomer.name.toLowerCase()) ||
          budgetCustomer.name.toLowerCase().includes(c.name.toLowerCase());
          
        return phoneMatch || nameMatch;
      });
      
      setSearchResults(similar.slice(0, 5)); // Limit to 5 results
    }
  }, [isOpen, budgetCustomer, customers]);

  const handleConfirm = () => {
    switch (selectedOption) {
      case "budget":
        // Use the budget customer info to create a new customer
        onCustomerSelected(null, true);
        break;
      case "existing":
        // Use the selected existing customer
        if (!selectedCustomer) {
          toast.error("Selecione um cliente existente");
          return;
        }
        onCustomerSelected(selectedCustomer, false);
        break;
      case "new":
        // Using the form to create a new customer
        // This is handled by the CustomerForm onSubmitSuccess
        break;
    }
    onOpenChange(false);
  };

  const handleCustomerFormSubmitSuccess = () => {
    fetchCustomers();
    onCustomerSelected(null, false); // Will use the newly created customer ID from the form submission
    onOpenChange(false);
    toast.success("Cliente criado com sucesso!");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-lg font-semibold">
            Selecione o Cliente para o Pedido
          </DialogTitle>
        </DialogHeader>
        
        {!isCreatingNewCustomer ? (
          <>
            <CustomerSelectionOptions 
              budgetCustomer={budgetCustomer}
              selectedOption={selectedOption}
              setSelectedOption={setSelectedOption}
              onCreateNewClick={() => setIsCreatingNewCustomer(true)}
            />
            
            {selectedOption === "existing" && (
              <CustomerSearchResults
                searchResults={searchResults}
                selectedCustomer={selectedCustomer}
                setSelectedCustomer={setSelectedCustomer}
                customers={customers}
              />
            )}
            
            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button 
                type="button"
                onClick={handleConfirm}
                disabled={selectedOption === "existing" && !selectedCustomer}
              >
                Confirmar
              </Button>
            </DialogFooter>
          </>
        ) : (
          <div className="py-2">
            <h3 className="font-medium mb-3">Cadastrar novo cliente</h3>
            <CustomerForm 
              onSubmitSuccess={handleCustomerFormSubmitSuccess} 
            />
            <Button
              type="button"
              variant="link"
              className="mt-2 p-0"
              onClick={() => setIsCreatingNewCustomer(false)}
            >
              Voltar para seleção
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CustomerSelectionDialog;
