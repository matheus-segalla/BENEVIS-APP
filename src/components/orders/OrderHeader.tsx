
import React, { useEffect, useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Customer } from "@/types/models";
import { cn } from "@/lib/utils";
import { Search, User, Phone, MapPin } from "lucide-react";

type Props = {
  form: UseFormReturn<any>;
  customers: Customer[];
  onManualChange: (isManual: boolean) => void;
  onFieldChange?: () => void;
  className?: string;
  isManualClient?: boolean;
  onCustomerCreated?: (customerId: string) => void;
};

export default function OrderHeader({ 
  form, 
  customers, 
  onManualChange, 
  onFieldChange,
  className,
  isManualClient = false,
  onCustomerCreated
}: Props) {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    onManualChange(isManualClient);
  }, [isManualClient, onManualChange]);

  useEffect(() => {
    if (searchTerm.trim() !== "") {
      const results = customers.filter((c) =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCustomers(results);
    } else {
      setFilteredCustomers([]);
    }
  }, [searchTerm, customers]);

  // Listen for when a new customer is created to update search results
  useEffect(() => {
    if (onCustomerCreated && customers.length > 0) {
      // If we have customers and a customer was just created, 
      // we might want to update the filtered results
      if (searchTerm.trim() !== "") {
        const results = customers.filter((c) =>
          c.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredCustomers(results);
      }
    }
  }, [customers, searchTerm, onCustomerCreated]);

  const handleSelectCustomer = (customer: Pick<Customer, "id" | "name" | "phone" | "address">) => {
    // Clear any previous validation errors that might be visible
    form.clearErrors("customer_id");
    form.clearErrors("customer_name");
    form.clearErrors("customer_phone");
    form.clearErrors("customer_address");
    
    // Definir o ID do cliente no formulário (importante para o envio do pedido)
    form.setValue("customer_id", customer.id);
    
    // Definir os campos visíveis do cliente
    form.setValue("customer_name", customer.name);
    form.setValue("customer_phone", customer.phone || "");
    form.setValue("customer_address", customer.address || "");
    
    console.log("Cliente selecionado:", customer.id, customer.name);
    
    setSearchTerm("");
    onFieldChange?.();
  };

  return (
    <div className={cn("space-y-4", className)}>
      {!isManualClient && (
        <div className="space-y-2 relative">
          <Label className="text-blue-700 flex items-center gap-2 font-medium">
            <Search className="h-4 w-4" />
            <span>Buscar cliente</span>
          </Label>
          <Input
            placeholder="Digite o nome do cliente..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              onFieldChange?.();
            }}
            className="border-2 border-blue-100 focus-visible:ring-blue-500 shadow-sm"
          />
          {filteredCustomers.length > 0 && (
            <ul className="border-2 p-2 rounded-lg shadow-md bg-white max-h-40 overflow-auto absolute z-50 w-full bg-gradient-to-r from-blue-50 to-white">
              {filteredCustomers.slice(0, 5).map((c) => (
                <li
                  key={c.id}
                  className="cursor-pointer hover:bg-blue-100 p-2 rounded transition-colors"
                  onClick={() => handleSelectCustomer({
                    id: c.id,
                    name: c.name,
                    phone: c.phone || "",
                    address: c.address || ""
                  })}
                >
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-blue-600" />
                    <strong>{c.name}</strong>
                  </div>
                  <div className="text-sm text-gray-600 ml-6">{c.phone}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="customer_name" className="text-gray-700 flex items-center gap-2 mb-2">
            <User className="h-4 w-4 text-blue-600" />
            <span>Nome</span>
          </Label>
          <Input
            id="customer_name"
            {...form.register("customer_name")}
            onChange={(e) => {
              form.setValue("customer_name", e.target.value);
              onFieldChange?.();
            }}
            disabled={!isManualClient}
            className={cn(
              "border-2 shadow-sm",
              isManualClient ? "border-blue-200 focus-visible:ring-blue-500" : "bg-gray-50"
            )}
          />
        </div>

        <div>
          <Label htmlFor="customer_phone" className="text-gray-700 flex items-center gap-2 mb-2">
            <Phone className="h-4 w-4 text-blue-600" />
            <span>Telefone</span>
          </Label>
          <Input
            id="customer_phone"
            {...form.register("customer_phone")}
            onChange={(e) => {
              form.setValue("customer_phone", e.target.value);
              onFieldChange?.();
            }}
            disabled={!isManualClient}
            className={cn(
              "border-2 shadow-sm",
              isManualClient ? "border-blue-200 focus-visible:ring-blue-500" : "bg-gray-50"
            )}
          />
        </div>

        <div>
          <Label htmlFor="customer_address" className="text-gray-700 flex items-center gap-2 mb-2">
            <MapPin className="h-4 w-4 text-blue-600" />
            <span>Endereço</span>
          </Label>
          <Input
            id="customer_address"
            {...form.register("customer_address")}
            onChange={(e) => {
              form.setValue("customer_address", e.target.value);
              onFieldChange?.();
            }}
            disabled={!isManualClient}
            className={cn(
              "border-2 shadow-sm",
              isManualClient ? "border-blue-200 focus-visible:ring-blue-500" : "bg-gray-50"
            )}
          />
        </div>
      </div>
      
      {/* Campo oculto para armazenar o ID do cliente */}
      <input type="hidden" {...form.register("customer_id")} />
    </div>
  );
}
