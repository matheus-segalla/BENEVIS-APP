
import React, { useState } from "react";
import { Product } from "@/types/models";
import { ReceiptItem } from "@/types/receipts";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/sonner";
import { Card } from "@/components/ui/card";

type ReceiptItemSelectorProps = {
  products: Product[];
  onAddItem: (item: Omit<ReceiptItem, "id">) => boolean;
};

const ReceiptItemSelector: React.FC<ReceiptItemSelectorProps> = ({
  products,
  onAddItem,
}) => {
  const [selectedProduct, setSelectedProduct] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [unitPrice, setUnitPrice] = useState<number>(0);
  const [observation, setObservation] = useState<string>("");

  const handleProductChange = (productId: string) => {
    setSelectedProduct(productId);
    const product = products.find((p) => p.id === productId);
    if (product) {
      setUnitPrice(product.price);
    }
  };

  const handleAddItem = () => {
    if (!selectedProduct) {
      toast.error("Selecione um produto");
      return;
    }

    if (quantity <= 0) {
      toast.error("A quantidade deve ser maior que zero");
      return;
    }

    if (unitPrice <= 0) {
      toast.error("O preço unitário deve ser maior que zero");
      return;
    }

    const subtotal = quantity * unitPrice;
    
    const newItem: Omit<ReceiptItem, "id"> = {
      product_id: selectedProduct,
      quantity,
      unit_price: unitPrice,
      subtotal,
      observation: observation.trim() || undefined,
    };

    const success = onAddItem(newItem);
    
    if (success) {
      // Reset form
      setSelectedProduct("");
      setQuantity(1);
      setUnitPrice(0);
      setObservation("");
    }
  };

  return (
    <Card className="p-4 space-y-4 bg-white border-receipt-100">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="product" className="text-receipt-800">Produto</Label>
          <Select value={selectedProduct} onValueChange={handleProductChange}>
            <SelectTrigger id="product" className="border-receipt-200 focus-visible:ring-receipt-300">
              <SelectValue placeholder="Selecione um produto" />
            </SelectTrigger>
            <SelectContent>
              {products.map((product) => (
                <SelectItem key={product.id} value={product.id}>
                  {product.name} (R$ {product.price.toFixed(2)})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="quantity" className="text-receipt-800">Quantidade</Label>
            <Input
              id="quantity"
              type="number"
              min="0.01"
              step="0.01"
              value={quantity}
              onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
              disabled={!selectedProduct}
              className={!selectedProduct ? "bg-gray-100" : "border-receipt-200 focus-visible:ring-receipt-300"}
            />
          </div>
          
          <div>
            <Label htmlFor="price" className="text-receipt-800">Preço unitário</Label>
            <Input
              id="price"
              type="number"
              min="0.01"
              step="0.01"
              value={unitPrice}
              onChange={(e) => setUnitPrice(parseFloat(e.target.value) || 0)}
              disabled={!selectedProduct}
              className={!selectedProduct ? "bg-gray-100" : "border-receipt-200 focus-visible:ring-receipt-300"}
            />
          </div>
        </div>
      </div>
      
      <div>
        <Label htmlFor="observation" className="text-receipt-800">Observação (opcional)</Label>
        <Textarea
          id="observation"
          placeholder="Observação sobre o item"
          value={observation}
          onChange={(e) => setObservation(e.target.value)}
          disabled={!selectedProduct}
          className={!selectedProduct ? "bg-gray-100" : "border-receipt-200 focus-visible:ring-receipt-300"}
        />
      </div>
      
      <div className="flex justify-end">
        <Button
          type="button"
          onClick={handleAddItem}
          className="gap-1 flex items-center"
          disabled={!selectedProduct}
          variant="receipt"
        >
          <Plus className="h-4 w-4" />
          <span>Adicionar Item</span>
        </Button>
      </div>
    </Card>
  );
};

export default ReceiptItemSelector;
