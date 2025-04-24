
import React, { useState } from "react";
import { useData } from "@/context/DataContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatCurrency } from "@/lib/format";
import type { OrderItem } from "@/types/models";

type ProductSelectionProps = {
  orderItems: OrderItem[];
  onAddItem: (item: OrderItem) => void;
  onRemoveItem: (id: string) => void;
};

const ProductSelection = ({ orderItems, onAddItem, onRemoveItem }: ProductSelectionProps) => {
  const { products } = useData();
  const [selectedProduct, setSelectedProduct] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);

  const handleAddItem = () => {
    if (!selectedProduct || quantity <= 0) return;

    const product = products.find((p) => p.id === selectedProduct);
    if (!product) return;

    const newItem: OrderItem = {
      id: `item-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      unit: product.unit,
      quantity,
      unitPrice: product.price,
    };

    onAddItem(newItem);
    setSelectedProduct("");
    setQuantity(1);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-6">
          <Select onValueChange={setSelectedProduct} value={selectedProduct}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione um produto" />
            </SelectTrigger>
            <SelectContent>
              {products.map((product) => (
                <SelectItem key={product.id} value={product.id}>
                  {product.name} - {formatCurrency(product.price)}/{product.unit}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="col-span-4">
          <Input
            type="number"
            placeholder="Qtd"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
          />
        </div>
        <div className="col-span-2">
          <Button
            type="button"
            onClick={handleAddItem}
            className="w-full bg-construction-600 hover:bg-construction-700"
          >
            +
          </Button>
        </div>
      </div>

      <div className="max-h-64 overflow-y-auto">
        {orderItems.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            Nenhum produto adicionado
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Produto</th>
                <th className="text-center py-2">Qtd</th>
                <th className="text-right py-2">Subtotal</th>
                <th className="w-10"></th>
              </tr>
            </thead>
            <tbody>
              {orderItems.map((item) => (
                <tr key={item.id} className="border-b">
                  <td className="py-2">
                    {item.productName}
                    <div className="text-xs text-muted-foreground">
                      {formatCurrency(item.unitPrice)}/{item.unit}
                    </div>
                  </td>
                  <td className="text-center py-2">{item.quantity}</td>
                  <td className="text-right py-2">
                    {formatCurrency(item.quantity * item.unitPrice)}
                  </td>
                  <td className="py-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onRemoveItem(item.id)}
                    >
                      ✕
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ProductSelection;
