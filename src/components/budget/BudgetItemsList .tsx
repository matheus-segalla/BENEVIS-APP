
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
import type { DraftBudgetItem } from "@/types/budget";
import type { Product } from "@/types/models";

type BudgetItemsListProps = {
  items: DraftBudgetItem[];
  products: Product[];
  onRemoveItem: (index: number) => void;
  onUpdateItem: (index: number, updated: Partial<DraftBudgetItem>) => void;
};

const BudgetItemsList: React.FC<BudgetItemsListProps> = ({
  items,
  products,
  onRemoveItem,
  onUpdateItem,
}) => {
  const getProductName = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };

  if (items.length === 0) {
    return (
      <div className="text-center p-4 border rounded-md bg-muted/20">
        <p className="text-muted-foreground">Nenhum produto selecionado</p>
      </div>
    );
  }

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
            <TableRow key={`${item.product_id}-${index}`}>
              <TableCell>{getProductName(item.product_id)}</TableCell>
              <TableCell>
                <Input
                  type="number"
                  min="1"
                  className="w-28"
                  value={item.quantity}
                  onChange={(e) => 
                    onUpdateItem(index, { 
                      quantity: parseFloat(e.target.value),
                      subtotal: parseFloat(e.target.value) * item.unit_price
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

export default BudgetItemsList;
