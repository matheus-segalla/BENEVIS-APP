
import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useData } from "@/context/DataContext";
import type { Customer } from "@/types/models";

const formSchema = z.object({
  name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  address: z.string().min(5, "Endereço deve ter pelo menos 5 caracteres"),
  phone: z.string().min(10, "Telefone deve ter pelo menos 10 dígitos"),
});

type CustomerFormProps = {
  customer?: Customer;
  onSubmitSuccess?: () => void;
};

const CustomerForm: React.FC<CustomerFormProps> = ({ customer, onSubmitSuccess }) => {
  const { addCustomer, updateCustomer } = useData();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: customer
      ? { name: customer.name, address: customer.address, phone: customer.phone }
      : { name: "", address: "", phone: "" },
  });

  const formatPhone = (value: string) => {
    // Remove all non-digit characters
    const numbers = value.replace(/\D/g, '');
    
    // Apply the mask based on the length of the input
    if (numbers.length <= 2) {
      return `(${numbers}`;
    } else if (numbers.length <= 6) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    } else if (numbers.length <= 10) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 6)}-${numbers.slice(6)}`;
    } else {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formattedValue = formatPhone(e.target.value);
    form.setValue("phone", formattedValue);
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (customer) {
      // Update existing customer
      updateCustomer({
        ...customer,
        name: values.name,
        address: values.address,
        phone: values.phone
      });
    } else {
      // Create new customer
      addCustomer({
        name: values.name,
        address: values.address,
        phone: values.phone,
      });
    }

    form.reset();
    if (onSubmitSuccess) onSubmitSuccess();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome do Cliente</FormLabel>
              <FormControl>
                <Input placeholder="Nome completo ou razão social" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Endereço</FormLabel>
              <FormControl>
                <Input placeholder="Rua, número, bairro" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Telefone</FormLabel>
              <FormControl>
                <Input 
                  placeholder="(00) 00000-0000" 
                  {...field} 
                  value={field.value}
                  onChange={(e) => {
                    handlePhoneChange(e);
                  }}
                  maxLength={15} // (99) 99999-9999 format has 15 characters
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="bg-construction-600 hover:bg-construction-700">
          {customer ? "Atualizar Cliente" : "Adicionar Cliente"}
        </Button>
      </form>
    </Form>
  );
};

export default CustomerForm;
