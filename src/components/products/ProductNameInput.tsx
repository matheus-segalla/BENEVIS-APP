
import React from "react";
import { Input } from "@/components/ui/input";
import { FormControl, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { formatCurrency } from "@/lib/format";
import type { Product } from "@/types/models";

type ProductNameInputProps = {
  value: string;
  onChange: (value: string) => void;
  nameExists: boolean;
  suggestedProducts: Product[];
  fieldProps: any;
};

const ProductNameInput: React.FC<ProductNameInputProps> = ({
  value,
  onChange,
  nameExists,
  suggestedProducts,
  fieldProps
}) => {
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const uppercaseValue = value.toUpperCase();
    onChange(uppercaseValue);
  };

  return (
    <FormItem className="relative">
      <FormLabel>Nome do Produto</FormLabel>
      <FormControl>
        <div>
          <Input 
            placeholder="Ex: CIMENTO PORTLAND 50KG" 
            {...fieldProps} 
            onChange={handleNameChange}
            value={value}
            className={nameExists ? "border-red-500" : ""}
          />
          {suggestedProducts.length > 0 && (
            <div className="absolute z-10 mt-1 w-full bg-white border rounded-md shadow-lg max-h-60 overflow-auto">
              <div className="p-2 text-sm font-medium border-b">Produtos similares:</div>
              {suggestedProducts.map((p) => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => onChange(p.name.toUpperCase())}
                  className="w-full text-left p-2.5 hover:bg-gray-100 cursor-pointer text-sm border-b last:border-b-0"
                >
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-gray-500 tabular-nums">
                    {p.unit} - {formatCurrency(p.price)}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </FormControl>
      <FormMessage />
      {nameExists && (
        <div className="text-red-500 text-sm">Um produto com este nome já existe</div>
      )}
    </FormItem>
  );
};

export default ProductNameInput;
