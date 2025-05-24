
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types/models";
import { Plus, Search } from "lucide-react";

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
    <div className="relative overflow-visible z-[200]" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center gap-2">
        <div className="flex-1 relative overflow-visible">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-500 h-4 w-4 z-10" />
          <Input
            placeholder="Digite para buscar o produto..."
            value={searchTerm}
            onChange={handleSearch}
            className="flex-1 shadow-sm border-2 border-blue-100 focus:ring-2 focus:ring-blue-500 pl-10 transition-all relative z-10 bg-white"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
        <Button
          type="button"
          onClick={handleAddProductClick}
          className="bg-blue-600 text-white hover:bg-blue-700 px-3 transition-colors shadow-sm"
          title="Cadastrar novo produto"
        >
          <Plus className="mr-1" size={16} />
          Novo
        </Button>
      </div>

      {!hasSelected && filteredProducts.length > 0 && (
        <ul className="absolute z-[300] w-full border-2 rounded-lg bg-white shadow-2xl p-2 max-h-60 overflow-auto mt-1 left-0 right-0 border-blue-200">
          {filteredProducts.map((product) => (
            <li
              key={product.id}
              className="cursor-pointer hover:bg-blue-50 p-3 rounded transition-all border-b border-gray-100 last:border-b-0"
              onClick={(e) => {
                e.stopPropagation();
                handleSelectProduct(product);
              }}
            >
              <div className="flex flex-col">
                <span className="font-medium text-blue-800">{product.name}</span>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-gray-600">{product.unit}</span>
                  <span className="text-green-700 font-medium">R$ {product.price.toFixed(2)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
