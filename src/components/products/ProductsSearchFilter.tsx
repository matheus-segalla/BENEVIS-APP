
import React from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const PRODUCT_CATEGORIES = [
  "Todos",
  "Materiais de Construção",
  "Ferramentas",
  "Elétrico",
  "Hidráulico",
  "Acabamento",
  "Jardim",
  "Pintura",
  "Geral",
];

interface ProductsSearchFilterProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  selectedCategory: string;
  setSelectedCategory: (value: string) => void;
  resetPage: () => void;
}

const ProductsSearchFilter: React.FC<ProductsSearchFilterProps> = ({
  searchTerm,
  setSearchTerm,
  selectedCategory,
  setSelectedCategory,
  resetPage,
}) => {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <div className="flex-grow">
        <Input
          type="search"
          enterKeyHint="search"
          placeholder="Buscar produtos..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            resetPage();
          }}
        />
      </div>
      <div className="w-full sm:w-56 shrink-0">
        <Select
          value={selectedCategory}
          onValueChange={(value) => {
            setSelectedCategory(value);
            resetPage();
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            {PRODUCT_CATEGORIES.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default ProductsSearchFilter;
