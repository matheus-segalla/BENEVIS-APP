
import React from "react";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types/models";
import { useProductForm } from "@/hooks/useProductForm";
import ProductNameInput from "./ProductNameInput";
import ProductImageField from "./ProductImageField";
import ProductUnitField from "./ProductUnitField";
import ProductCategoryField from "./ProductCategoryField";
import ProductPriceField from "./ProductPriceField";

const ProductForm: React.FC<{
  product?: Product;
  onSubmitSuccess?: () => void;
}> = ({ product, onSubmitSuccess }) => {
  const {
    form,
    typedName,
    nameExists,
    suggestedProducts,
    handleNameChange,
    onSubmit
  } = useProductForm(product, onSubmitSuccess);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <ProductImageField
          value={form.watch("image_url")}
          onChange={(url) => form.setValue("image_url", url)}
          fieldProps={form.register("image_url")}
        />

        <ProductNameInput
          value={typedName}
          onChange={handleNameChange}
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

        <Button 
          type="submit" 
          className="bg-construction-600 hover:bg-construction-700"
          disabled={nameExists}
        >
          {product ? "Atualizar Produto" : "Adicionar Produto"}
        </Button>
      </form>
    </Form>
  );
};

export default ProductForm;
