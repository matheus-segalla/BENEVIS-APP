
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types/models";

type ProductQuantityPriceProps = {
  selectedProduct: Product;
  quantity: number;
  setQuantity: (quantity: number) => void;
  customPrice: number;
  setCustomPrice: (price: number) => void;
  onAddItem: () => void;
};

export default function ProductQuantityPrice({
  selectedProduct,
  quantity,
  setQuantity,
  customPrice,
  setCustomPrice,
  onAddItem
}: ProductQuantityPriceProps) {
  // Prevent event propagation to avoid closing parent dialogs
  const handleInputClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      <div>
        <Label>Quantidade</Label>
        <Input
          type="number"
          min={1}
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          onClick={handleInputClick}
        />
      </div>
      <div>
        <Label>Preço Unitário (editar)</Label>
        <Input
          type="number"
          min={0}
          step="0.01"
          value={customPrice}
          onClick={handleInputClick}
          onChange={(e) => setCustomPrice(Number(e.target.value))}
        />
      </div>
      <div className="flex items-end">
        <Button 
          onClick={(e) => {
            e.stopPropagation();
            onAddItem();
          }}
        >
          Adicionar Produto
        </Button>
      </div>
    </div>
  );
}
