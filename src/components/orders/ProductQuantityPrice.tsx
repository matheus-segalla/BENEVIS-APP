
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types/models";
import { Plus, Hash, Coins } from "lucide-react";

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
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 border-t border-gray-200 pt-4 bg-gradient-to-r from-gray-50 to-blue-50 p-4 rounded-lg shadow-sm">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label className="flex items-center gap-1 text-gray-700">
            <Hash className="h-4 w-4 text-blue-600" />
            <span>Quantidade</span>
          </Label>
          <Input
            type="number"
            min={0.01}
            step={0.01}
            value={quantity}
            onChange={(e) => setQuantity(Number(parseFloat(e.target.value).toFixed(2)))}
            onClick={handleInputClick}
            disabled={isDisabled}
            className={`${isDisabled ? "bg-gray-100" : "border-2 border-blue-100 focus-visible:ring-blue-500"} w-full mt-1`}
          />
        </div>
        <div>
          <Label className="text-gray-700">Unid.</Label>
          <Input
            type="text"
            value={selectedProduct?.unit || "un"}
            readOnly
            onClick={handleInputClick}
            disabled
            className="bg-gray-100 w-full mt-1 border-gray-200"
          />
        </div>
      </div>
      <div>
        <Label className="flex items-center gap-1 text-gray-700">
          <Coins className="h-4 w-4 text-blue-600" />
          <span>Preço Unitário (editar)</span>
        </Label>
        <Input
          type="number"
          min={0}
          step="0.01"
          value={customPrice}
          onClick={handleInputClick}
          onChange={(e) => setCustomPrice(Number(e.target.value))}
          disabled={isDisabled}
          className={isDisabled ? "bg-gray-100 mt-1" : "border-2 border-blue-100 focus-visible:ring-blue-500 mt-1"}
        />
      </div>
      <div className="flex items-end">
        <Button 
          onClick={(e) => {
            e.stopPropagation();
            onAddItem();
          }}
          disabled={isDisabled}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-medium shadow-sm transition-colors"
        >
          <Plus className="mr-1 h-4 w-4" />
          Adicionar Produto
        </Button>
      </div>
    </div>
  );
}
