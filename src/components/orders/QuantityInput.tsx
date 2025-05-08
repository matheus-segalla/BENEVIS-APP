
import React from "react";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { UseFormReturn } from "react-hook-form";
import * as z from "zod";

const itemFormSchema = z.object({
  product_id: z.string().min(1, "Selecione um produto"),
  quantity: z.number().min(0.01, "A quantidade deve ser maior que 0"),
});

type QuantityInputProps = {
  form: UseFormReturn<z.infer<typeof itemFormSchema>>;
};

const QuantityInput: React.FC<QuantityInputProps> = ({ form }) => {
  return (
    <FormField
      control={form.control}
      name="quantity"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Quantidade</FormLabel>
          <Input
            type="number"
            min="0.01"
            step="0.01"
            {...field}
            onChange={(e) => field.onChange(Number(parseFloat(e.target.value).toFixed(2)))}
          />
        </FormItem>
      )}
    />
  );
};

export default QuantityInput;
