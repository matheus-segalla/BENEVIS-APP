
import React from "react";
import { UseFormReturn } from "react-hook-form";
import { PRODUCT_CATEGORIES } from "@/components/products/ProductCategoryField";
import ProductNameInput from "@/components/products/ProductNameInput";
import ProductImageField from "@/components/products/ProductImageField";
import ProductUnitField from "@/components/products/ProductUnitField";
import ProductCategoryField from "@/components/products/ProductCategoryField";
import ProductPriceField from "@/components/products/ProductPriceField";
import { useIsMobile } from "@/hooks/use-mobile";

type ProductFormData = {
  name: string;
  unit: string;
  category: typeof PRODUCT_CATEGORIES[number];
  price: number;
  image_url: string | null;
};

type ProductFormFieldsProps = {
  form: UseFormReturn<ProductFormData>;
  typedName: string;
  nameExists: boolean;
  suggestedProducts: any[];
  onNameChange: (value: string) => void;
};

const ProductFormFields: React.FC<ProductFormFieldsProps> = ({
  form,
  typedName,
  nameExists,
  suggestedProducts,
  onNameChange
}) => {
  const isMobile = useIsMobile();

  return (
    <div className={`space-y-3 ${isMobile ? 'p-4' : 'p-6'}`}>
      <ProductImageField
        value={form.watch("image_url")}
        onChange={(url) => form.setValue("image_url", url)}
        fieldProps={form.register("image_url")}
      />
      
      <ProductNameInput
        value={typedName}
        onChange={onNameChange}
        nameExists={nameExists}
        suggestedProducts={suggestedProducts}
        fieldProps={form.register("name")}
      />
      
      <ProductUnitField
        value={form.watch("unit")}
        onChange={(value) => form.setValue("unit", value)}
        fieldProps={form.register("unit")}
      />
      
      <ProductCategoryField
        value={form.watch("category")}
        onChange={(value) => form.setValue("category", value)}
        fieldProps={form.register("category")}
      />

      <ProductPriceField
        value={form.watch("price")}
        onChange={(value) => form.setValue("price", value)}
        fieldProps={form.register("price")}
      />

      {/* Mobile: Add bottom padding for the fixed button */}
      {isMobile && <div className="h-24" />}
    </div>
  );
};

export default ProductFormFields;
