import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types/models";

type ProductSearchProps = {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  hasSelected: boolean;
  setHasSelected: (value: boolean) => void;
  onClickAddProduct: () => void;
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

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <Input
          placeholder="Digite para buscar o produto..."
          value={searchTerm}
          onChange={handleSearch}
          className="flex-1 shadow-sm border border-gray-300 focus:ring-2 focus:ring-green-500"
        />
        <Button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onClickAddProduct();
          }}
          className="border border-green-500 text-green-600 hover:bg-green-100 font-bold px-2 py-1 rounded-md"
          title="Cadastrar novo produto"
        >
          +
        </Button>
      </div>

      {!hasSelected && filteredProducts.length > 0 && (
        <ul className="absolute z-50 w-full border rounded bg-white shadow p-2 max-h-40 overflow-auto mt-1">
          {filteredProducts.map((product) => (
            <li
              key={product.id}
              className="cursor-pointer hover:bg-gray-100 p-2 rounded"
              onClick={() => handleSelectProduct(product)}
            >
              {product.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
