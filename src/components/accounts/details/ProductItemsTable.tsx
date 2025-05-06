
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
import { Trash2, Edit } from "lucide-react";
import { format } from 'date-fns';
import { formatCurrency } from "@/lib/format";
import type { Product } from "@/types/models";

type ProductItem = {
  id: string;
  created_at: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  amount: number;
  description: string;
  type: string;
};

type ProductItemsTableProps = {
  items: ProductItem[];
  products: Product[];
  onEdit: (item: ProductItem) => void;
  onDelete: (item: ProductItem) => void;
};

const ProductItemsTable: React.FC<ProductItemsTableProps> = ({
  items,
  products,
  onEdit,
  onDelete
}) => {
  const getProductName = (productId: string) => {
    return products.find(p => p.id === productId)?.name || "Produto não encontrado";
  };
  
  if (items.length === 0) {
    return <p className="text-muted-foreground">Nenhum produto retirado pelo cliente</p>;
  }
  
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Data</TableHead>
            <TableHead>Produto</TableHead>
            <TableHead>Quantidade</TableHead>
            <TableHead>Preço Unit.</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell>{format(new Date(item.created_at), 'dd/MM/yyyy HH:mm')}</TableCell>
              <TableCell>{item.product_id ? getProductName(item.product_id) : item.description}</TableCell>
              <TableCell>{item.quantity}</TableCell>
              <TableCell>{item.unit_price ? formatCurrency(item.unit_price) : "-"}</TableCell>
              <TableCell className="font-medium text-red-600">{formatCurrency(item.amount)}</TableCell>
              <TableCell>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => onEdit(item)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={() => onDelete(item)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default ProductItemsTable;
