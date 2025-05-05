
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types/models";
import { Plus } from "lucide-react";

type ProductSearchProps = {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  hasSelected: boolean;
  setHasSelected: (value: boolean) => void;
  onClickAddProduct: (e?: React.MouseEvent) => void;
};

export default function ProductSearch({
  products,
  onSelectProduct,
  searchTerm,
  setSearchTerm,
  hasSelected,
  setHasSelected,
  onClickAddProduct,
}: ProductSearchProps) {
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    setHasSelected(false);

    if (value.trim().length > 0) {
      const results = products.filter((p) =>
        p.name.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredProducts(results.slice(0, 5));
    } else {
      setFilteredProducts([]);
    }
  };

  const handleSelectProduct = (product: Product) => {
    onSelectProduct(product);
    setSearchTerm(product.name);
    setHasSelected(true);
    setFilteredProducts([]);
  };

  const handleAddProductClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onClickAddProduct(e);
  };

  return (
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center gap-2">
        <Input
          placeholder="Digite para buscar o produto..."
          value={searchTerm}
          onChange={handleSearch}
          className="flex-1 shadow-sm border border-gray-300 focus:ring-2 focus:ring-green-500"
          onClick={(e) => e.stopPropagation()}
        />
        <Button
          type="button"
          onClick={handleAddProductClick}
          className="bg-green-600 text-white hover:bg-green-700 px-3"
          title="Cadastrar novo produto"
        >
          <Plus className="mr-1" size={16} />
        </Button>
      </div>

      {!hasSelected && filteredProducts.length > 0 && (
        <ul className="absolute z-50 w-full border rounded bg-white shadow p-2 max-h-40 overflow-auto mt-1">
          {filteredProducts.map((product) => (
            <li
              key={product.id}
              className="cursor-pointer hover:bg-gray-100 p-2 rounded"
              onClick={(e) => {
                e.stopPropagation();
                handleSelectProduct(product);
              }}
            >
              {product.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
