import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import type { Product } from "@/types/models";

type ProductSearchProps = {
  products: Product[];
  onSelectProduct: (product: Product) => void;
};

export default function ProductSearch({ products, onSelectProduct }: ProductSearchProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (value.length > 0) {
      const results = products.filter(p =>
        p.name.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredProducts(results.slice(0, 5));
    } else {
      setFilteredProducts([]);
    }
  };

  return (
    <div className="relative space-y-2">
      <div>
        <Input
          placeholder="Digite para buscar o produto..."
          value={searchTerm}
          onChange={handleSearch}
          className="shadow-sm border border-gray-300 focus:ring-2 focus:ring-green-500"
        />
      </div>


      {filteredProducts.length > 0 && (
        <ul className="absolute z-50 w-full border rounded bg-white shadow p-2 max-h-40 overflow-auto mt-1">
          {filteredProducts.map((product) => (
            <li
              key={product.id}
              className="cursor-pointer hover:bg-gray-100 p-2 rounded"
              onClick={() => {
                onSelectProduct(product);
                setSearchTerm(product.name);
                setFilteredProducts([]);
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
