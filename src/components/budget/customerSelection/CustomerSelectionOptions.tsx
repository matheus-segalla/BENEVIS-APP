
import React from "react";
import { Button } from "@/components/ui/button";
import { Check, PlusCircle, Search } from "lucide-react";
import type { Customer } from "@/types/models";

interface CustomerSelectionOptionsProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCustomer: Customer | null;
  useNewCustomer: boolean;
  onChooseNewCustomer: () => void;
}

const CustomerSelectionOptions: React.FC<CustomerSelectionOptionsProps> = ({
  searchQuery,
  onSearchChange,
  selectedCustomer,
  useNewCustomer,
  onChooseNewCustomer
}) => {
  return (
    <div className="flex flex-col space-y-2">
      <div className="text-sm font-medium text-gray-700">Opções disponíveis:</div>
      
      <div className="flex flex-col space-y-2">
        <Button
          type="button"
          variant={useNewCustomer ? "default" : "outline"}
          className="justify-start"
          onClick={onChooseNewCustomer}
        >
          <div className="flex items-center">
            <PlusCircle className="mr-2 h-4 w-4" />
            <span>Criar novo cliente com dados do orçamento</span>
            {useNewCustomer && <Check className="ml-2 h-4 w-4" />}
          </div>
        </Button>
        
        <Button
          type="button"
          variant={!useNewCustomer && searchQuery ? "default" : "outline"}
          className="justify-start"
          onClick={() => onSearchChange(searchQuery || " ")}
          disabled={!searchQuery && !selectedCustomer}
        >
          <div className="flex items-center">
            <Search className="mr-2 h-4 w-4" />
            <span>Buscar cliente existente</span>
            {!useNewCustomer && selectedCustomer && <Check className="ml-2 h-4 w-4" />}
          </div>
        </Button>
      </div>
    </div>
  );
};

export default CustomerSelectionOptions;
