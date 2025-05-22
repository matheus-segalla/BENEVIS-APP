
import React from "react";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { UseFormReturn } from "react-hook-form";
import { OrderFormInputs } from "./useOrderFormLogic";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import SellerSelect from "@/components/shared/SellerSelect";

type OrderFormFieldsProps = {
  form: UseFormReturn<OrderFormInputs>;
  onFormChange: () => void;
};

const OrderFormFields: React.FC<OrderFormFieldsProps> = ({
  form,
  onFormChange
}) => {
  return (
    <div className="space-y-4">
      {/* Observation Field */}
      <FormField
        control={form.control}
        name="observation"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Observações</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Observações adicionais sobre o pedido..."
                className="resize-none"
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                  onFormChange();
                }}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Seller Selection Field */}
      <FormField
        control={form.control}
        name="seller"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Vendedor</FormLabel>
            <FormControl>
              <SellerSelect
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value);
                  onFormChange();
                }}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};

export default OrderFormFields;
