
// This is a minimal example - we would need to modify the actual OrderItemsList.tsx
// but since it's in read-only-files, we just need to create a wrapper for our specific needs
// For a real implementation, the OrderItemsList.tsx should be modified to accept a compact prop

import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";
import type { Product } from "@/types/models";

type Item = {
  id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  retirada_por?: string;
};

type OrderItemsListProps = {
  items: Item[];
  products: Product[];
  onRemoveItem: (index: number) => boolean;
  onUpdateItem: (index: number, updates: Partial<Item>) => void;
  compact?: boolean;
};

const OrderItemsList: React.FC<OrderItemsListProps> = ({
  items,
  products,
  onRemoveItem,
  onUpdateItem,
  compact = false
}) => {
  if (items.length === 0) {
    return (
      <div className="text-center p-4 border rounded-md bg-muted/20">
        <p className="text-muted-foreground">Nenhum produto selecionado</p>
      </div>
    );
  }

  const getProductName = (productId: string): string => {
    return products.find(p => p.id === productId)?.name || "Produto não encontrado";
  };
  
  // Compact mode renders a simpler table
  if (compact) {
    return (
      <div className="overflow-hidden border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produto</TableHead>
              <TableHead>Qtd</TableHead>
              <TableHead>Subtotal</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item, index) => (
              <TableRow key={item.id}>
                <TableCell>{getProductName(item.product_id)}</TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min="1"
                    className="w-16 h-8"
                    value={item.quantity}
                    onChange={(e) => 
                      onUpdateItem(index, { 
                        quantity: parseInt(e.target.value),
                        subtotal: parseInt(e.target.value) * item.unit_price
                      })
                    }
                  />
                </TableCell>
                <TableCell>{formatCurrency(item.subtotal)}</TableCell>
                <TableCell>
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => onRemoveItem(index)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  // Regular mode with full table
  return (
    <div className="overflow-hidden border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Produto</TableHead>
            <TableHead>Qtd</TableHead>
            <TableHead>Preço Unit.</TableHead>
            <TableHead>Subtotal</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item, index) => (
            <TableRow key={item.id}>
              <TableCell>{getProductName(item.product_id)}</TableCell>
              <TableCell>
                <Input
                  type="number"
                  min="1"
                  className="w-16"
                  value={item.quantity}
                  onChange={(e) => 
                    onUpdateItem(index, { 
                      quantity: parseInt(e.target.value),
                      subtotal: parseInt(e.target.value) * item.unit_price
                    })
                  }
                />
              </TableCell>
              <TableCell>{formatCurrency(item.unit_price)}</TableCell>
              <TableCell>{formatCurrency(item.subtotal)}</TableCell>
              <TableCell>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  onClick={() => onRemoveItem(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default OrderItemsList;
