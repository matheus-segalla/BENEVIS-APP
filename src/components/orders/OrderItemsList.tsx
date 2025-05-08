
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
import { Trash2, MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency } from "@/lib/format";
import type { OrderItem } from "@/types/orders";
import type { Product } from "@/types/models";

// Define a more universal Item type to accommodate both OrderItems and AccountItems
export type Item = {
  id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  retirada_por?: string;
  observation?: string;
};

type OrderItemsListProps = {
  items: OrderItem[] | Item[];
  products: Product[];
  onRemoveItem: (index: number) => boolean | void;
  onUpdateItem: (index: number, updates: Partial<OrderItem | Item>) => void;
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
  
  // Handle removal and return true to maintain compatibility
  const handleRemoveItem = (index: number) => {
    const result = onRemoveItem(index);
    return result === undefined ? true : result;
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
              <TableHead>Preço</TableHead>
              <TableHead>Subtotal</TableHead>
              <TableHead>Observação</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item, index) => (
              <TableRow key={item.id || `item-${index}`}>
                <TableCell>{getProductName(item.product_id)}</TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min="1"
                    className="w-24 h-8"
                    value={item.quantity}
                    onChange={(e) => 
                      onUpdateItem(index, { 
                        quantity: parseInt(e.target.value),
                        subtotal: parseInt(e.target.value) * item.unit_price
                      })
                    }
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    className="w-24 h-8"
                    value={item.unit_price}
                    onChange={(e) => 
                      onUpdateItem(index, { 
                        unit_price: parseFloat(e.target.value),
                        subtotal: item.quantity * parseFloat(e.target.value)
                      })
                    }
                  />
                </TableCell>
                <TableCell>{formatCurrency(item.subtotal)}</TableCell>
                <TableCell>
                  <Input
                    type="text"
                    placeholder="Observação"
                    className="w-32 h-8"
                    value={item.observation || ""}
                    onChange={(e) => 
                      onUpdateItem(index, { observation: e.target.value })
                    }
                  />
                </TableCell>
                <TableCell>
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => handleRemoveItem(index)}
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
            <TableHead>Observação</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item, index) => (
            <TableRow key={item.id || `item-${index}`}>
              <TableCell>{getProductName(item.product_id)}</TableCell>
              <TableCell>
                <Input
                  type="number"
                  min="1"
                  className="w-28"
                  value={item.quantity}
                  onChange={(e) => 
                    onUpdateItem(index, { 
                      quantity: parseInt(e.target.value),
                      subtotal: parseInt(e.target.value) * item.unit_price
                    })
                  }
                />
              </TableCell>
              <TableCell>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  className="w-28"
                  value={item.unit_price}
                  onChange={(e) => 
                    onUpdateItem(index, { 
                      unit_price: parseFloat(e.target.value),
                      subtotal: item.quantity * parseFloat(e.target.value)
                    })
                  }
                />
              </TableCell>
              <TableCell>{formatCurrency(item.subtotal)}</TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <MessageCircle className="h-4 w-4 text-blue-500 flex-shrink-0" />
                  <Textarea
                    placeholder="Observação do item (opcional)"
                    className="min-h-0 h-9 py-1 resize-none border-blue-100 focus-visible:border-blue-300"
                    value={item.observation || ""}
                    onChange={(e) => 
                      onUpdateItem(index, { observation: e.target.value })
                    }
                    rows={1}
                  />
                </div>
              </TableCell>
              <TableCell>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  onClick={() => handleRemoveItem(index)}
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
