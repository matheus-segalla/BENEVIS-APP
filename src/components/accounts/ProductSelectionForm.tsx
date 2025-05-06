
import React from "react";
import { Label } from "@/components/ui/label";
import ProductSearch from "../orders/ProductSearch";
import type { Product } from "@/types/models";

interface ProductSelectionFormProps {
  products: Product[];
  selectedProduct: Product | null;
  handleSelectProduct: (product: Product) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  hasSelected: boolean;
  setHasSelected: (value: boolean) => void;
  isAddingProduct: boolean;
  setIsAddingProduct: (value: boolean) => void;
  description: string;
  setDescription: (value: string) => void;
}

const ProductSelectionForm: React.FC<ProductSelectionFormProps> = ({
  products,
  selectedProduct,
  handleSelectProduct,
  searchTerm,
  setSearchTerm,
  hasSelected,
  setHasSelected,
  isAddingProduct,
  setIsAddingProduct,
  description,
  setDescription,
}) => {
  return (
    <div className="space-y-2">
      <Label>Produto</Label>
      <ProductSearch
        products={products}
        onSelectProduct={handleSelectProduct}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        hasSelected={hasSelected}
        setHasSelected={setHasSelected}
        onClickAddProduct={() => setIsAddingProduct(true)}
      />
    </div>
  );
};

export default ProductSelectionForm;
