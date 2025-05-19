
import React, { useCallback } from "react";
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { UseFormReturn } from "react-hook-form";
import { OrderFormInputs } from "./useOrderFormLogic";

type OrderFormFieldsProps = {
  form: UseFormReturn<OrderFormInputs>;
  discount: number;
  onDiscountChange: (value: number) => void;
  onFormChange: () => void;
};

const OrderFormFields: React.FC<OrderFormFieldsProps> = ({
  form,
  discount,
  onDiscountChange,
  onFormChange
}) => {
  // Handle numeric input validation
  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === '-' || event.key === '+') {
      event.preventDefault();
    }
  }, []);

  return (
    <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <FormField
            control={form.control}
            name="order_date"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel className="text-blue-700">Data do Pedido</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP", { locale: ptBR })
                        ) : (
                          <span>Selecione a data</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      locale={ptBR}
                      selected={field.value}
                      onSelect={(date) => {
                        field.onChange(date);
                        onFormChange();
                      }}
                      disabled={(date) => date > new Date()}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div>
          <label className="text-sm font-medium text-blue-700">Desconto</label>
          <Input
            type="number"
            step="0.01"
            placeholder="0.00"
            value={discount.toString()}
            onChange={(e) => {
              const value = e.target.value;
              const parsedValue = parseFloat(value);
              if (!isNaN(parsedValue) && parsedValue >= 0) {
                onDiscountChange(parsedValue);
              } else if (value === "") {
                onDiscountChange(0);
              }
            }}
            onKeyDown={handleKeyDown}
            className="border-2 border-blue-100 focus-visible:ring-blue-500 shadow-sm mt-1"
          />
        </div>
      </div>
    </div>
  );
};

export default OrderFormFields;
