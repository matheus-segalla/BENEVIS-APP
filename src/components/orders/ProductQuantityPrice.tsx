
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types/models";
import { Plus, Hash, Coins } from "lucide-react";
import { parseDecimalInput, roundCurrency } from "@/lib/money";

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
    <div className="border-t border-gray-200 pt-3 bg-gradient-to-r from-gray-50 to-blue-50 p-3 rounded-lg shadow-sm space-y-3 sm:space-y-0">
      {/* Layout mobile: campos em coluna, desktop: em grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div className="grid grid-cols-2 gap-2 sm:col-span-1">
          <div>
            <Label className="flex items-center gap-1 text-gray-700 text-xs sm:text-sm">
              <Hash className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600" />
              <span>Quantidade</span>
            </Label>
            <Input
              type="number"
              inputMode="decimal"
              min={0.001}
              step="0.001"
              value={Number.isFinite(quantity) && quantity > 0 ? quantity : ""}
              onChange={(e) => setQuantity(parseDecimalInput(e.target.value, 3))}
              onClick={handleInputClick}
              disabled={isDisabled}
              className={`${isDisabled ? "bg-gray-100" : "border-2 border-blue-100 focus-visible:ring-blue-500"} w-full mt-1 h-11 sm:h-10 tabular-nums`}
            />
          </div>
          <div>
            <Label className="text-gray-700 text-xs sm:text-sm">Unid.</Label>
            <Input
              type="text"
              value={selectedProduct?.unit || "un"}
              readOnly
              onClick={handleInputClick}
              disabled
              className="bg-gray-100 w-full mt-1 border-gray-200 h-11 sm:h-10"
            />
          </div>
        </div>
        
        <div className="sm:col-span-1">
          <Label className="flex items-center gap-1 text-gray-700 text-xs sm:text-sm">
            <Coins className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600" />
            <span>Preço Unitário</span>
          </Label>
          <Input
            type="number"
            inputMode="decimal"
            min={0}
            step="0.01"
            value={Number.isFinite(customPrice) ? customPrice : ""}
            onClick={handleInputClick}
            onChange={(e) => setCustomPrice(roundCurrency(parseDecimalInput(e.target.value, 2)))}
            disabled={isDisabled}
            className={isDisabled ? "bg-gray-100 mt-1 h-11 sm:h-10 tabular-nums" : "border-2 border-blue-100 focus-visible:ring-blue-500 mt-1 h-11 sm:h-10 tabular-nums"}
          />
        </div>
        
        <div className="flex items-end sm:col-span-2 lg:col-span-1">
          <Button 
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAddItem();
            }}
            disabled={isDisabled}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-medium shadow-sm transition-colors h-11 sm:h-10 text-sm"
          >
            <Plus className="mr-1 h-4 w-4" />
            <span className="truncate">Adicionar Produto</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
