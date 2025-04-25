import React, { useEffect, useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Customer } from "@/types/models"; // ou "@/types/orders" dependendo de onde você salvou

type Props = {
  form: UseFormReturn<any>;
  customers: Customer[];
  onManualChange: (isManual: boolean) => void;
};

export default function OrderHeader({ form, customers, onManualChange }: Props) {
  const [manualEntry, setManualEntry] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    onManualChange(manualEntry);
  }, [manualEntry]);

  useEffect(() => {
    const results = customers.filter((c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCustomers(results);
  }, [searchTerm, customers]);

  const handleSelectCustomer = (customer: Pick<Customer, "name" | "phone" | "address">) => {
    form.setValue("customer_name", customer.name);
    form.setValue("customer_phone", customer.phone);
    form.setValue("customer_address", customer.address);
    setSearchTerm(customer.name);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Label htmlFor="manual">Cliente manual?</Label>
        <Switch
          id="manual"
          checked={manualEntry}
          onCheckedChange={setManualEntry}
        />
      </div>

      {!manualEntry && (
        <div className="space-y-2">
          <Label>Buscar cliente</Label>
          <Input
            placeholder="Digite o nome do cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {filteredCustomers.length > 0 && (
            <ul className="border p-2 rounded shadow bg-white max-h-40 overflow-auto">
              {filteredCustomers.slice(0, 5).map((c) => (
                <li
                  key={c.id}
                  className="cursor-pointer hover:bg-gray-100 p-1 rounded"
                  onClick={() => handleSelectCustomer({
                    name: c.name,
                    phone: c.phone,
                    address: c.address
                  })}
                >
                  <strong>{c.name}</strong> - {c.phone}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="customer_name">Nome</Label>
          <Input
            id="customer_name"
            {...form.register("customer_name")}
            disabled={!manualEntry}
          />
        </div>

        <div>
          <Label htmlFor="customer_phone">Telefone</Label>
          <Input
            id="customer_phone"
            {...form.register("customer_phone")}
            disabled={!manualEntry}
          />
        </div>

        <div>
          <Label htmlFor="customer_address">Endereço</Label>
          <Input
            id="customer_address"
            {...form.register("customer_address")}
            disabled={!manualEntry}
          />
        </div>
      </div>
    </div>
  );
}
