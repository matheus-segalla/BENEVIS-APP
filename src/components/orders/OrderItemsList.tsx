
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
import { ScrollArea } from "@/components/ui/scroll-area";
import type { OrderItem } from "@/types/orders";
import type { Product } from "@/types/models";

type OrderItemsListProps = {
  items: OrderItem[];
  products: Product[];
  onRemoveItem: (index: number) => void;
  onUpdateItem: (index: number, updated: Partial<OrderItem>) => void;
};

const OrderItemsList: React.FC<OrderItemsListProps> = ({ items, products, onRemoveItem, onUpdateItem }) => {
  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };

  if (items.length === 0) {
    return (
      <p className="text-muted-foreground text-sm px-4 py-2">
        Nenhum item adicionado ao pedido.
      </p>
    );
  }

  return (
    <div className="rounded-md border">
      <ScrollArea className="h-[300px]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produto</TableHead>
              <TableHead>Quantidade</TableHead>
              <TableHead>Preço Unitário</TableHead>
              <TableHead>Subtotal</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item, index) => (
              <TableRow key={item.id || `${item.product_id}-${index}`}>
                <TableCell className="py-2">{getProductName(item.product_id)}</TableCell>
                <TableCell className="py-2">
                  <Input
                    type="number"
                    min={1}
                    value={item.quantity}
                    className="h-8"
                    onChange={(e) =>
                      onUpdateItem(index, {
                        quantity: Number(e.target.value),
                        subtotal: Number(e.target.value) * item.unit_price,
                      })
                    }
                  />
                </TableCell>
                <TableCell className="py-2">
                  <Input
                    type="number"
                    min={0}
                    step={0.01}
                    value={item.unit_price}
                    className="h-8"
                    onChange={(e) =>
                      onUpdateItem(index, {
                        unit_price: Number(e.target.value),
                        subtotal: item.quantity * Number(e.target.value),
                      })
                    }
                  />
                </TableCell>
                <TableCell className="py-2">
                  R$ {Number(item.subtotal).toFixed(2)}
                </TableCell>
                <TableCell className="py-2">
                  <Button
                    variant="destructive"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => onRemoveItem(index)}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
    </div>
  );
};

export default OrderItemsList;
