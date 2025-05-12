
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Plus, UserPlus } from "lucide-react";
import { Customer } from "@/types/models";

type Props = {
  customers: Customer[];
  onSelect: (customer: Customer) => void;
  onManualModeToggle: () => void;
  selectedCustomer: Customer | null;
};

export default function CustomerSearch({
  customers,
  onSelect,
  onManualModeToggle,
  selectedCustomer
}: Props) {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [isSearchFocused, setIsSearchFocused] = useState<boolean>(false);
  
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    if (value.trim() !== "") {
      const filtered = customers.filter(customer =>
        customer.name.toLowerCase().includes(value.toLowerCase()) ||
        customer.phone.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 5);
      setFilteredCustomers(filtered);
    } else {
      setFilteredCustomers([]);
    }
  };

  // Hide customer list when selection is made
  const handleSelect = (customer: Customer) => {
    onSelect(customer);
    setSearchTerm(`${customer.name} - ${customer.phone}`);
    setFilteredCustomers([]);
  };

  // Toggle manual client mode
  const handleManualModeClick = () => {
    onManualModeToggle();
    setSearchTerm("");
    setFilteredCustomers([]);
  };

  return (
    <div className="relative">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-600 h-4 w-4" />
          <Input
            placeholder="Buscar cliente pelo nome ou telefone..."
            value={searchTerm}
            onChange={handleSearch}
            className="pl-10 border-blue-200 focus:ring-blue-500 focus-visible:ring-blue-500"
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => {
              // Delay to allow click on customer option
              setTimeout(() => setIsSearchFocused(false), 150);
            }}
          />
        </div>
        <Button type="button" onClick={handleManualModeClick} variant="outline" className="border-blue-200 text-blue-700 hover:bg-blue-50">
          <UserPlus className="h-4 w-4 mr-2" />
          Cliente Manual
        </Button>
      </div>

      {/* Display search results */}
      {(isSearchFocused || filteredCustomers.length > 0) && (
        <ul className="absolute z-50 mt-1 w-full bg-white rounded-md shadow-lg max-h-60 overflow-auto border-2 border-blue-100">
          {filteredCustomers.length > 0 ? (
            filteredCustomers.map((customer) => (
              <li
                key={customer.id}
                className="px-4 py-3 hover:bg-blue-50 cursor-pointer transition-colors flex justify-between"
                onClick={() => handleSelect(customer)}
              >
                <div>
                  <div className="font-medium">{customer.name}</div>
                  <div className="text-sm text-gray-500">{customer.phone}</div>
                </div>
                <div className="text-sm text-gray-500 truncate max-w-[200px]">
                  {customer.address}
                </div>
              </li>
            ))
          ) : searchTerm.trim() !== "" ? (
            <li className="px-4 py-3 text-gray-500 flex justify-between items-center">
              <span>Nenhum cliente encontrado</span>
              <Button 
                type="button" 
                variant="ghost" 
                size="sm" 
                className="text-blue-600 hover:text-blue-700"
                onClick={handleManualModeClick}
              >
                <Plus className="h-3 w-3 mr-1" />
                Cliente manual
              </Button>
            </li>
          ) : null}
        </ul>
      )}

      {/* Show selected customer details if any */}
      {selectedCustomer && (
        <div className="mt-2 p-3 bg-blue-50 rounded-md border border-blue-200">
          <h4 className="font-medium text-blue-700">Cliente selecionado:</h4>
          <div className="text-sm flex flex-col gap-1 mt-1">
            <p><span className="font-medium">Nome:</span> {selectedCustomer.name}</p>
            <p><span className="font-medium">Telefone:</span> {selectedCustomer.phone}</p>
            <p><span className="font-medium">Endereço:</span> {selectedCustomer.address}</p>
          </div>
          <Button
            type="button"
            variant="ghost" 
            size="sm"
            className="mt-2 text-blue-700 hover:bg-blue-100 p-0 h-auto"
            onClick={() => {
              setSearchTerm("");
              onSelect({
                id: "",
                name: "",
                phone: "",
                address: "",
              } as Customer);
            }}
          >
            Limpar seleção
          </Button>
        </div>
      )}
    </div>
  );
}
