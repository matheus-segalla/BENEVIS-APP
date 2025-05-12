
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { 
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CheckIcon, ChevronsUpDownIcon, UserPlusIcon } from "lucide-react";
import { Customer } from "@/types/models";

type CustomerSearchProps = {
  customers: Customer[];
  onSelect: (customer: Customer) => void;
  onManualModeToggle: () => void;
  selectedCustomer: Customer | null;
};

const CustomerSearch: React.FC<CustomerSearchProps> = ({
  customers,
  onSelect,
  onManualModeToggle,
  selectedCustomer
}) => {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>(customers);

  // Update filtered customers when customers prop changes
  useEffect(() => {
    const filtered = searchTerm
      ? customers.filter((customer) => 
          customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (customer.phone && customer.phone.includes(searchTerm)))
      : customers;
    
    setFilteredCustomers(filtered);
  }, [customers, searchTerm]);

  return (
    <div className="flex gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between border-gray-300"
          >
            {selectedCustomer ? selectedCustomer.name : "Selecione um cliente"}
            <ChevronsUpDownIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[300px] p-0">
          <Command>
            <CommandInput 
              placeholder="Buscar cliente..." 
              onValueChange={setSearchTerm}
            />
            <CommandEmpty>Nenhum cliente encontrado.</CommandEmpty>
            <CommandGroup className="max-h-[300px] overflow-auto">
              {filteredCustomers.map((customer) => (
                <CommandItem
                  key={customer.id}
                  value={customer.name}
                  onSelect={() => {
                    onSelect(customer);
                    setOpen(false);
                  }}
                >
                  <div className="flex flex-col">
                    <span>{customer.name}</span>
                    {customer.phone && <span className="text-xs text-gray-500">{customer.phone}</span>}
                  </div>
                  <CheckIcon
                    className={`ml-auto h-4 w-4 ${
                      selectedCustomer?.id === customer.id ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>

      <Button 
        variant="secondary" 
        onClick={onManualModeToggle}
        className="flex-shrink-0"
        title="Adicionar cliente manualmente"
      >
        <UserPlusIcon className="h-4 w-4" />
      </Button>
    </div>
  );
};

export default CustomerSearch;
