
import React from "react";
import { Textarea } from "@/components/ui/textarea";
import { FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { ClipboardEdit } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { OrderFormSchema } from "@/hooks/orders/useOrderForm";

interface OrderObservationFieldProps {
  form: UseFormReturn<OrderFormSchema>;
  onFormChange: () => void;
}

const OrderObservationField: React.FC<OrderObservationFieldProps> = ({
  form,
  onFormChange
}) => {
  return (
    <FormField
      control={form.control}
      name="observation"
      render={({ field }) => (
        <FormItem className="mt-3">
          <FormLabel className="flex items-center gap-1 text-blue-700">
            <ClipboardEdit className="h-4 w-4" />
            <span>Observações</span>
          </FormLabel>
          <FormControl>
            <Textarea 
              placeholder="Observações do pedido"
              className="resize-none h-9 py-1 min-h-0 border-2 border-blue-100 focus-visible:ring-blue-500"
              rows={1}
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
  );
};

export default OrderObservationField;
