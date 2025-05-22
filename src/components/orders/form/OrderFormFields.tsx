
import React from "react";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { UseFormReturn } from "react-hook-form";
import { OrderFormInputs } from "./useOrderFormLogic";
import { Input } from "@/components/ui/input";
import { Calendar, ClipboardEdit } from "lucide-react";
import { Card } from "@/components/ui/card";

type OrderFormFieldsProps = {
  form: UseFormReturn<OrderFormInputs>;
  onFormChange: () => void;
};

const OrderFormFields: React.FC<OrderFormFieldsProps> = ({
  form,
  onFormChange
}) => {
  return (
    <Card className="p-4 shadow-md border-purple-100 hover:shadow-lg transition-shadow">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="order_date"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-1 text-purple-700">
                <Calendar className="h-4 w-4" />
                <span>Data</span>
              </FormLabel>
              <FormControl>
                <Input 
                  type="date"
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                    onFormChange();
                  }}
                  className="border-2 border-purple-100 focus-visible:ring-purple-500"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="observation"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-1 text-purple-700">
                <ClipboardEdit className="h-4 w-4" />
                <span>Observações Adicionais</span>
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                    onFormChange();
                  }}
                  placeholder="Notas sobre o pedido"
                  className="border-2 border-purple-100 focus-visible:ring-purple-500"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </Card>
  );
};

export default OrderFormFields;
