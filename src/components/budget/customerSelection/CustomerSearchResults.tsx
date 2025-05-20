
import React from "react";
import { Button } from "@/components/ui/button";
import { User, Phone, MapPin, Check } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Customer } from "@/types/models";

interface CustomerSearchResultsProps {
  customers: Customer[];
  selectedCustomerId: string;
  onSelectCustomer: (customer: Customer) => void;
}

const CustomerSearchResults: React.FC<CustomerSearchResultsProps> = ({
  customers,
  selectedCustomerId,
  onSelectCustomer
}) => {
  if (customers.length === 0) {
    return (
      <div className="text-center py-4 text-gray-500">
        Nenhum cliente encontrado
      </div>
    );
  }

  return (
    <div className="border rounded-md overflow-hidden">
      <div className="bg-gray-50 px-4 py-2 border-b">
        <h3 className="font-medium text-sm text-gray-700">
          Resultados da busca ({customers.length})
        </h3>
      </div>
      
      <ScrollArea className="max-h-64">
        <div className="divide-y">
          {customers.map(customer => (
            <Button
              key={customer.id}
              variant="ghost"
              className={`w-full justify-start px-4 py-3 h-auto ${
                selectedCustomerId === customer.id ? 'bg-gray-100' : ''
              }`}
              onClick={() => onSelectCustomer(customer)}
            >
              <div className="flex items-start w-full">
                <div className="flex-grow text-left">
                  <div className="flex items-center">
                    <User className="h-3.5 w-3.5 mr-1 text-gray-500" />
                    <span className="font-medium">{customer.name}</span>
                  </div>
                  
                  {customer.phone && (
                    <div className="flex items-center text-xs text-gray-600 mt-1">
                      <Phone className="h-3 w-3 mr-1" />
                      <span>{customer.phone}</span>
                    </div>
                  )}
                  
                  {customer.address && (
                    <div className="flex items-center text-xs text-gray-600 mt-1">
                      <MapPin className="h-3 w-3 mr-1" />
                      <span className="truncate max-w-[230px]">{customer.address}</span>
                    </div>
                  )}
                </div>
                
                {selectedCustomerId === customer.id && (
                  <Check className="h-5 w-5 text-green-600 flex-shrink-0" />
                )}
              </div>
            </Button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};

export default CustomerSearchResults;
