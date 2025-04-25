
import React from "react";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Product } from "@/types/models";
import type { UseFormReturn } from "react-hook-form";
import * as z from "zod";

const itemFormSchema = z.object({
  product_id: z.string().min(1, "Selecione um produto"),
  quantity: z.number().min(1, "A quantidade deve ser maior que 0"),
});

type ProductSelectProps = {
  form: UseFormReturn<z.infer<typeof itemFormSchema>>;
  products: Product[];
};

const ProductSelect: React.FC<ProductSelectProps> = ({ form, products }) => {
  return (
    <FormField
      control={form.control}
      name="product_id"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Produto</FormLabel>
          <Select onValueChange={field.onChange} value={field.value}>
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um produto" />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {products.map((product) => (
                <SelectItem key={product.id} value={product.id}>
                  {product.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormItem>
      )}
    />
  );
};

export default ProductSelect;
