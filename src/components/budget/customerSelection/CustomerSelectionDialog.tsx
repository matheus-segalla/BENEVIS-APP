import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useData } from '@/context/DataContext';
import CustomerForm from '@/components/customers/CustomerForm';
import CustomerSearchResults from './CustomerSearchResults';
import CustomerSelectionOptions from './CustomerSelectionOptions';
import { Customer } from '@/types/models';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

type CustomerSelectionDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectCustomer: (customer: Customer) => void;
  selectedCustomerId?: string;
};

const CustomerSelectionDialog: React.FC<CustomerSelectionDialogProps> = ({
  isOpen,
  onOpenChange,
  onSelectCustomer,
  selectedCustomerId
}) => {
  const { customers } = useData();
  const [tab, setTab] = useState<string>('select');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);

  // Get the selected customer if there is one
  const selectedCustomer = selectedCustomerId 
    ? customers.find(c => c.id === selectedCustomerId) 
    : undefined;

  // Function to handle search
  const handleSearch = (query: string) => {
    setSearchQuery(query);

    if (!query.trim()) {
      setFilteredCustomers(customers);
      return;
    }
    
    const lowerQuery = query.toLowerCase();
    const filtered = customers.filter(customer => 
      customer.name.toLowerCase().includes(lowerQuery) ||
      (customer.email && customer.email.toLowerCase().includes(lowerQuery)) ||
      (customer.phone && customer.phone.toLowerCase().includes(lowerQuery))
    );
    
    setFilteredCustomers(filtered);
  };

  // Reset when dialog is opened
  React.useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setFilteredCustomers(customers);
      // If we already have a selected customer, stay on select tab
      // otherwise go to search tab if there are customers to search
      if (!selectedCustomerId) {
        setTab(customers.length > 0 ? 'select' : 'create');
      } else {
        setTab('select');
      }
    }
  }, [isOpen, customers, selectedCustomerId]);

  // Handle customer creation success 
  const handleCustomerCreated = () => {
    setTab('select');
  };

  // Handle customer selection
  const handleSelectCustomer = (customer: Customer) => {
    onSelectCustomer(customer);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Cliente do orçamento</DialogTitle>
            <Button 
              variant="ghost" 
              className="h-8 w-8 p-0" 
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Fechar</span>
            </Button>
          </div>
        </DialogHeader>
        
        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="grid grid-cols-2 mb-4">
            <TabsTrigger value="select">
              {selectedCustomer ? "Cliente selecionado" : "Selecionar cliente"}
            </TabsTrigger>
            <TabsTrigger value="create">Novo cliente</TabsTrigger>
          </TabsList>
          
          <TabsContent value="select" className="space-y-4">
            <CustomerSelectionOptions
              searchQuery={searchQuery}
              onSearchChange={handleSearch}
              selectedCustomer={selectedCustomer}
            />
            
            <CustomerSearchResults 
              customers={filteredCustomers}
              onSelectCustomer={handleSelectCustomer}
              selectedCustomerId={selectedCustomerId}
            />
          </TabsContent>
          
          <TabsContent value="create">
            <CustomerForm
              onSuccess={() => handleCustomerCreated()}
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default CustomerSelectionDialog;
