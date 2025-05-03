
import React from "react";
import { FormControl, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
          <SelectItem value="unidade">Unidade</SelectItem>
          <SelectItem value="kg">Kilogramas (kg)</SelectItem>
          <SelectItem value="m²">Metro Quadrado (m²)</SelectItem>
          <SelectItem value="m³">Metro Cúbico (m³)</SelectItem>
          <SelectItem value="m">Metro (m)</SelectItem>
          <SelectItem value="saco">Saco</SelectItem>
          <SelectItem value="barra">Barra</SelectItem>
          <SelectItem value="litro">Litro</SelectItem>
        </SelectContent>
      </Select>
      <FormMessage />
    </FormItem>
  );
};

export default ProductUnitField;
