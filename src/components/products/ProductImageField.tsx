
import React from "react";
import { FormControl, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import ProductImageUpload from "./ProductImageUpload";

type ProductImageFieldProps = {
  value: string | null;
  onChange: (url: string | null) => void;
  fieldProps: any;
};

const ProductImageField: React.FC<ProductImageFieldProps> = ({
  value,
  onChange,
  fieldProps
}) => {
  return (
    <FormItem>
      <FormLabel>Imagem do Produto</FormLabel>
      <FormControl>
        <ProductImageUpload
          imageUrl={value}
          onImageChange={(url) => onChange(url)}
        />
      </FormControl>
      <FormMessage />
    </FormItem>
  );
};

export default ProductImageField;
