
import React from "react";
import { FormControl, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const PRODUCT_CATEGORIES = [
  'Materiais de Construção', 
  'Ferramentas', 
  'Elétrico', 
  'Hidráulico', 
  'Acabamento', 
  'Jardim', 
  'Pintura', 
  'Geral'
] as const;

type ProductCategoryFieldProps = {
  value: typeof PRODUCT_CATEGORIES[number];
  onChange: (value: typeof PRODUCT_CATEGORIES[number]) => void;
  fieldProps: any;
};

const ProductCategoryField: React.FC<ProductCategoryFieldProps> = ({
  value,
  onChange,
  fieldProps
}) => {
  return (
    <FormItem>
      <FormLabel>Categoria do Produto</FormLabel>
      <Select onValueChange={onChange} defaultValue={value}>
        <FormControl>
          <SelectTrigger>
            <SelectValue placeholder="Selecione uma categoria" />
          </SelectTrigger>
        </FormControl>
        <SelectContent>
          {PRODUCT_CATEGORIES.map((category) => (
            <SelectItem key={category} value={category}>
              {category}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FormMessage />
    </FormItem>
  );
};

export default ProductCategoryField;
