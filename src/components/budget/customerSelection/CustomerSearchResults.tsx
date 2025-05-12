
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Customer } from "@/types/models";
import { Search } from "lucide-react";

type CustomerSearchResultsProps = {
  searchResults: Customer[];
  selectedCustomer: Customer | null;
  setSelectedCustomer: (customer: Customer) => void;
  customers: Customer[];
};

const CustomerSearchResults: React.FC<CustomerSearchResultsProps> = ({
  searchResults,
  selectedCustomer,
  setSelectedCustomer,
  customers
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>(searchResults);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);

    if (term.length > 0) {
      const results = customers.filter(
        c => c.name.toLowerCase().includes(term) || 
             (c.phone && c.phone.includes(term))
      );
      setFilteredCustomers(results.slice(0, 5));
    } else {
      setFilteredCustomers(searchResults);
    }
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
        <Input
          placeholder="Buscar cliente por nome ou telefone..."
          value={searchTerm}
          onChange={handleSearch}
          className="pl-9"
        />
      </div>

      <div className="border rounded-md max-h-[150px] overflow-y-auto">
        {filteredCustomers.length > 0 ? (
          <ul className="divide-y">
            {filteredCustomers.map((customer) => (
              <li
                key={customer.id}
                className={`p-2 cursor-pointer hover:bg-gray-100 transition-colors ${
                  selectedCustomer?.id === customer.id ? "bg-blue-50" : ""
                }`}
                onClick={() => setSelectedCustomer(customer)}
              >
                <div className="font-medium">{customer.name}</div>
                <div className="text-sm text-gray-500">
                  {customer.phone} • {customer.address}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-3 text-center text-gray-500">
            Nenhum cliente encontrado
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerSearchResults;
