
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types/models";
import { Plus, Search } from "lucide-react";
import { formatCurrency } from "@/lib/format";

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
    <div className="relative z-[100]" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-500 h-4 w-4 z-10 pointer-events-none" />
          <Input
            type="search"
            enterKeyHint="search"
            placeholder="Digite para buscar o produto..."
            value={searchTerm}
            onChange={handleSearch}
            className="flex-1 shadow-sm border-2 border-blue-100 focus:ring-2 focus:ring-blue-500 pl-9 relative z-10 bg-white h-11 sm:h-10 text-base md:text-sm"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
        <Button
          type="button"
          onClick={handleAddProductClick}
          className="bg-blue-600 text-white hover:bg-blue-700 px-3 transition-colors shadow-sm h-11 sm:h-10 text-sm shrink-0"
          title="Cadastrar novo produto"
        >
          <Plus className="h-4 w-4 sm:mr-1" />
          <span className="hidden sm:inline">Novo</span>
        </Button>
      </div>

      {!hasSelected && filteredProducts.length > 0 && (
        <ul className="absolute z-[100] w-full border-2 rounded-xl bg-white shadow-xl p-1 max-h-56 overflow-y-auto overscroll-contain scroll-touch mt-1 left-0 right-0 border-blue-200">
          {filteredProducts.map((product) => (
            <li
              key={product.id}
              className="cursor-pointer hover:bg-blue-50 active:bg-blue-100 p-2.5 sm:p-3 rounded-lg transition-colors border-b border-gray-100 last:border-b-0 bg-white"
              onClick={(e) => {
                e.stopPropagation();
                handleSelectProduct(product);
              }}
            >
              <div className="flex flex-col">
                <span className="font-medium text-blue-900 text-sm sm:text-base truncate">{product.name}</span>
                <div className="flex justify-between text-xs sm:text-sm mt-0.5">
                  <span className="text-gray-600 truncate">{product.unit}</span>
                  <span className="text-green-700 font-semibold ml-2 tabular-nums">{formatCurrency(product.price)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
