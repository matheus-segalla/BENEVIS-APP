
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types/models";

type ProductQuantityPriceProps = {
  selectedProduct: Product | null;
  quantity: number;
  setQuantity: (quantity: number) => void;
  customPrice: number;
  setCustomPrice: (price: number) => void;
  onAddItem: () => void;
  isDisabled?: boolean;
};

export default function ProductQuantityPrice({
  selectedProduct,
  quantity,
  setQuantity,
  customPrice,
  setCustomPrice,
  onAddItem,
  isDisabled = false
}: ProductQuantityPriceProps) {
  // Prevent event propagation to avoid closing parent dialogs
  const handleInputClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 border-t border-gray-200 pt-4">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label>Quantidade</Label>
          <Input
            type="number"
            min={0.1}
            step={0.1}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            onClick={handleInputClick}
            disabled={isDisabled}
            className={`${isDisabled ? "bg-gray-100" : ""} w-full`} {/* Added w-full for better responsiveness */}
          />
        </div>
        <div>
          <Label>Unid.</Label>
          <Input
            type="text"
            value={selectedProduct?.unit || "un"}
            readOnly
            onClick={handleInputClick}
            disabled
            className="bg-gray-100"
          />
        </div>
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
          disabled={isDisabled}
          className={isDisabled ? "bg-gray-100" : ""}
        />
      </div>
      <div className="flex items-end">
        <Button 
          onClick={(e) => {
            e.stopPropagation();
            onAddItem();
          }}
          disabled={isDisabled}
        >
          Adicionar Produto
        </Button>
      </div>
    </div>
  );
}
