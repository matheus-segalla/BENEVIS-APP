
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
import type { OrderItem } from "@/types/orders";
import type { Product } from "@/types/models";

type OrderItemsListProps = {
  items: OrderItem[];
  products: Product[];
  onRemoveItem: (index: number) => void;
};

const OrderItemsList: React.FC<OrderItemsListProps> = ({ items, products, onRemoveItem }) => {
  const getProductName = (productId: string) => {
    return products.find(p => p.id === productId)?.name || "Produto não encontrado";
  };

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
            <TableRow key={index}>
              <TableCell>{getProductName(item.product_id)}</TableCell>
              <TableCell>{item.quantity}</TableCell>
              <TableCell>R$ {item.unit_price.toFixed(2)}</TableCell>
              <TableCell>R$ {item.subtotal.toFixed(2)}</TableCell>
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
