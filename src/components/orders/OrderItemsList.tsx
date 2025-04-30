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
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Produto</TableHead>
            <TableHead>Quantidade</TableHead>
            <TableHead>Preço Unitário</TableHead>
            <TableHead>Subtotal</TableHead>
            <TableHead className="w-[100px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item, index) => (
            <TableRow key={item.id || `${item.product_id}-${index}`}>
              <TableCell>{getProductName(item.product_id)}</TableCell>
              <TableCell>
                <Input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) =>
                    onUpdateItem(index, {
                      quantity: Number(e.target.value),
                      subtotal: Number(e.target.value) * item.unit_price,
                    })
                  }
                />
              </TableCell>
              <TableCell>
                <Input
                  type="number"
                  min={0}
                  step={0.01}
                  value={item.unit_price}
                  onChange={(e) =>
                    onUpdateItem(index, {
                      unit_price: Number(e.target.value),
                      subtotal: item.quantity * Number(e.target.value),
                    })
                  }
                />
              </TableCell>
              <TableCell>
                R$ {Number(item.subtotal).toFixed(2)}
              </TableCell>
              <TableCell>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => onRemoveItem(index)}
                >
                  <Trash2 className="w-4 h-4" />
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
