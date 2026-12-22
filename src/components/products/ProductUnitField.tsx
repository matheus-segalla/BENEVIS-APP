
import React from "react";
import { FormControl, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PRODUCT_UNITS } from "@/constants/business";

type ProductUnitFieldProps = {
  value: string;
  onChange: (value: string) => void;
  fieldProps: any;
};

const ProductUnitField: React.FC<ProductUnitFieldProps> = ({
  value,
  onChange,
  fieldProps
}) => {
  return (
    <FormItem>
      <FormLabel>Unidade de Medida</FormLabel>
      <Select onValueChange={onChange} defaultValue={value}>
        <FormControl>
          <SelectTrigger>
            <SelectValue placeholder="Selecione uma unidade" />
          </SelectTrigger>
        </FormControl>
        <SelectContent>
          {PRODUCT_UNITS.map((unit) => (
            <SelectItem key={unit.value} value={unit.value}>
              {unit.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FormMessage />
    </FormItem>
  );
};

export default ProductUnitField;
