
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import type { Customer } from "@/types/models";

type Props = {
    customers: Customer[];
    onSelectCustomer: (customer: Customer) => void;
};

export default function CustomerSearch({ customers, onSelectCustomer }: Props) {
    const [searchTerm, setSearchTerm] = useState("");
    const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setSearchTerm(value);

        if (value.length > 0) {
            const results = customers.filter((c) =>
                c.name.toLowerCase().includes(value.toLowerCase())
            );
            setFilteredCustomers(results.slice(0, 5));
        } else {
            setFilteredCustomers([]);
        }
    };

    const handleSelect = (customer: Customer) => {
        onSelectCustomer(customer);
        setSearchTerm(customer.name);
        setFilteredCustomers([]);
    };

    return (
        <div className="relative space-y-2">
            <Input
                placeholder="Buscar cliente por nome..."
                value={searchTerm}
                onChange={handleSearch}
            />
            {filteredCustomers.length > 0 && (
                <ul className="absolute z-50 w-full border rounded bg-white shadow p-2 max-h-40 overflow-auto mt-1">
                    {filteredCustomers.map((c) => (
                        <li
                            key={c.id}
                            className="cursor-pointer hover:bg-gray-100 p-2 rounded"
                            onClick={() => handleSelect(c)}
                        >
                            <strong>{c.name}</strong> - {c.phone}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
