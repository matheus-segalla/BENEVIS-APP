
import React from "react";
import { FormControl, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

type ProductPriceFieldProps = {
  value: number;
  onChange: (value: number) => void;
  fieldProps: any;
};

const ProductPriceField: React.FC<ProductPriceFieldProps> = ({
  value,
  onChange,
  fieldProps
}) => {
  return (
    <FormItem>
      <FormLabel>Preço (R$)</FormLabel>
      <FormControl>
        <Input
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          {...fieldProps}
        />
      </FormControl>
      <FormMessage />
    </FormItem>
  );
};

export default ProductPriceField;
