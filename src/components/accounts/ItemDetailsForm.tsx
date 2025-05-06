
import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/format";

interface ItemDetailsFormProps {
  quantity: number;
  setQuantity: (value: number) => void;
  unitPrice: number;
  setUnitPrice: (value: number) => void;
  description: string;
  setDescription: (value: string) => void;
  retiradaPor: string;
  setRetiradaPor: (value: string) => void;
  subtotal: number;
}

const ItemDetailsForm: React.FC<ItemDetailsFormProps> = ({
  quantity,
  setQuantity,
  unitPrice,
  setUnitPrice,
  description,
  setDescription,
  retiradaPor,
  setRetiradaPor,
  subtotal,
}) => {
  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="quantity">Quantidade</Label>
          <Input
            id="quantity"
            type="number"
            min="0.1"
            step="0.1"
            value={quantity}
            onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="unit-price">Preço Unitário</Label>
          <Input
            id="unit-price"
            type="number"
            min="0"
            step="0.01"
            value={unitPrice}
            onChange={(e) => setUnitPrice(parseFloat(e.target.value) || 0)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrição</Label>
        <Input
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descrição do item"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="retirada-por">Quem Retirou</Label>
        <Input
          id="retirada-por"
          value={retiradaPor}
          onChange={(e) => setRetiradaPor(e.target.value)}
          placeholder="Nome de quem retirou o produto"
        />
      </div>

      <div className="pt-2">
        <div className="flex justify-between">
          <span className="font-medium">Subtotal:</span>
          <span className="font-bold">{formatCurrency(subtotal)}</span>
        </div>
      </div>
    </>
  );
};

export default ItemDetailsForm;
