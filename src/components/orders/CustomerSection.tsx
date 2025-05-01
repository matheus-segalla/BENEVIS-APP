
import React, { useEffect } from "react";
import { UseFormReturn, Controller } from "react-hook-form";
import { Customer } from "@/types/models";
import { Input } from "@/components/ui/input";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import CustomerSearch from "@/components/customers/CustomerSearch";

interface CustomerSectionProps {
  form: UseFormReturn<any>;
  customers: Customer[];
  onFormChange: () => void;
  onManualChange: (isManual: boolean) => void;
  compactMode?: boolean;
}

const CustomerSection: React.FC<CustomerSectionProps> = ({
  form,
  customers,
  onFormChange,
  onManualChange,
  compactMode = false
}) => {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState("");
  const [isManualInput, setIsManualInput] = React.useState(false);

  useEffect(() => {
    onManualChange(isManualInput);
  }, [isManualInput]);

  const handleSelectCustomer = (customer: Customer) => {
    form.setValue("customer_name", customer.name);
    form.setValue("customer_phone", customer.phone);
    form.setValue("customer_address", customer.address);
    onFormChange();
    setValue(customer.name);
    setOpen(false);
    setIsManualInput(false);
  };

  const toggleManualInput = () => {
    if (!isManualInput) {
      form.setValue("customer_name", "");
      form.setValue("customer_phone", "");
      form.setValue("customer_address", "");
      onFormChange();
    }
    setIsManualInput(!isManualInput);
  };

  const formGridClass = compactMode ? "grid grid-cols-1 md:grid-cols-3 gap-2" : "grid grid-cols-1 md:grid-cols-3 gap-4";

  return (
    <div className="space-y-2">
      {/* Customer Select or Manual Input Toggle */}
      <div className="flex items-center justify-between mb-0">
        <h3 className="text-sm font-medium">Cliente</h3>
        <Button
          type="button"
          variant="link"
          size="sm"
          className="h-auto p-0 text-blue-600"
          onClick={toggleManualInput}
        >
          {isManualInput ? "Selecionar cliente" : "Entrada manual"}
        </Button>
      </div>

      {/* Customer Selection or Manual Input */}
      {isManualInput ? (
        <div className={formGridClass}>
          <FormField
            control={form.control}
            name="customer_name"
            render={({ field }) => (
              <FormItem className="space-y-1">
                <FormLabel className="text-xs">Nome</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Nome do cliente"
                    className="h-8"
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      onFormChange();
                    }}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="customer_phone"
            render={({ field }) => (
              <FormItem className="space-y-1">
                <FormLabel className="text-xs">Telefone</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Telefone"
                    className="h-8"
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      onFormChange();
                    }}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="customer_address"
            render={({ field }) => (
              <FormItem className="space-y-1">
                <FormLabel className="text-xs">Endereço</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Endereço"
                    className="h-8"
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      onFormChange();
                    }}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>
      ) : (
        <div className="space-y-2">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={open}
                className="w-full justify-between h-9"
              >
                {value
                  ? value
                  : "Selecione um cliente..."}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="p-0 w-[300px]" align="start">
              <CustomerSearch
                customers={customers}
                onSelectCustomer={handleSelectCustomer}
              />
            </PopoverContent>
          </Popover>

          {/* Display Selected Customer Info */}
          {value && (
            <div className={formGridClass}>
              <FormField
                control={form.control}
                name="customer_name"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs">Nome</FormLabel>
                    <FormControl>
                      <Input
                        className="h-8"
                        {...field}
                        readOnly
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="customer_phone"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs">Telefone</FormLabel>
                    <FormControl>
                      <Input
                        className="h-8"
                        {...field}
                        readOnly
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="customer_address"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs">Endereço</FormLabel>
                    <FormControl>
                      <Input
                        className="h-8"
                        {...field}
                        readOnly
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CustomerSection;
