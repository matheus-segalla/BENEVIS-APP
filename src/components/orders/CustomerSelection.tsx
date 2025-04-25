
import React from "react";
import { useData } from "@/context/DataContext";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UseFormReturn } from "react-hook-form";
import * as z from "zod";

const customerFormSchema = z.object({
  customerType: z.enum(["existing", "new"]),
  customerId: z.string().optional(),
  customerName: z.string().optional(),
  customerAddress: z.string().optional(),
  customerPhone: z.string().optional(),
});

type CustomerSelectionProps = {
  form: UseFormReturn<z.infer<typeof customerFormSchema>>;
};

const CustomerSelection = ({ form }: CustomerSelectionProps) => {
  const { customers } = useData();
  const customerType = form.watch("customerType");

  const handleExistingCustomerChange = (customerId: string) => {
    const selectedCustomer = customers.find(c => c.id === customerId);
    if (selectedCustomer) {
      // When selecting an existing customer, populate the form with their data
      form.setValue('customerId', selectedCustomer.id);
      form.setValue('customerName', selectedCustomer.name);
      form.setValue('customerAddress', selectedCustomer.address || '');
      form.setValue('customerPhone', selectedCustomer.phone || '');
    }
  };

  return (
    <div className="space-y-6">
      <FormField
        control={form.control}
        name="customerType"
        render={({ field }) => (
          <FormItem className="space-y-3">
            <FormLabel>Tipo de Cliente</FormLabel>
            <FormControl>
              <div className="flex flex-col space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    checked={field.value === "existing"}
                    onCheckedChange={() => field.onChange("existing")}
                    id="existing"
                  />
                  <label
                    htmlFor="existing"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Cliente Cadastrado
                  </label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    checked={field.value === "new"}
                    onCheckedChange={() => field.onChange("new")}
                    id="new"
                  />
                  <label
                    htmlFor="new"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Cliente Avulso
                  </label>
                </div>
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {customerType === "existing" ? (
        <FormField
          control={form.control}
          name="customerId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cliente</FormLabel>
              <Select onValueChange={(value) => {
                field.onChange(value);
                handleExistingCustomerChange(value);
              }} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um cliente" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      ) : (
        <>
          <FormField
            control={form.control}
            name="customerName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome</FormLabel>
                <FormControl>
                  <Input placeholder="Nome do cliente" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="customerAddress"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Endereço</FormLabel>
                <FormControl>
                  <Input placeholder="Endereço do cliente" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="customerPhone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Telefone</FormLabel>
                <FormControl>
                  <Input placeholder="Telefone do cliente" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      )}
    </div>
  );
};

export default CustomerSelection;
