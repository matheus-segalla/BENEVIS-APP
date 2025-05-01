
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
import type { Product } from "@/types/models";
import type { DraftBudgetItem } from "@/types/budget";

type BudgetItemsListProps = {
  items: DraftBudgetItem[];
  products: Product[];
  onRemoveItem: (index: number) => void;
  onUpdateItem: (index: number, updated: Partial<DraftBudgetItem>) => void;
};

const BudgetItemsList: React.FC<BudgetItemsListProps> = ({ items, products, onRemoveItem, onUpdateItem }) => {
  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };

  if (items.length === 0) {
    return (
      <p className="text-muted-foreground text-sm px-4 py-2">
        Nenhum item adicionado ao orçamento.
      </p>
    );
  }

  return (
    <div className="rounded-md border">
      <div className="relative">
        {/* Fixed Table Header */}
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-100">
              <TableHead className="font-semibold text-black sticky top-0 z-10">Produto</TableHead>
              <TableHead className="font-semibold text-black sticky top-0 z-10 w-[120px]">Quantidade</TableHead>
              <TableHead className="font-semibold text-black sticky top-0 z-10 w-[120px]">Preço Unit.</TableHead>
              <TableHead className="font-semibold text-black sticky top-0 z-10 w-[120px]">Subtotal</TableHead>
              <TableHead className="font-semibold text-black sticky top-0 z-10 w-[60px]"></TableHead>
            </TableRow>
          </TableHeader>
        </Table>
        
        {/* Scrollable Table Body */}
        <ScrollArea className="h-[180px]">
          <Table>
            <TableBody>
              {items.map((item, index) => (
                <TableRow key={`${item.product_id}-${index}`}>
                  <TableCell className="py-1">{getProductName(item.product_id)}</TableCell>
                  <TableCell className="py-1">
                    <Input
                      type="number"
                      min={1}
                      value={item.quantity}
                      className="h-7"
                      onChange={(e) =>
                        onUpdateItem(index, {
                          quantity: Number(e.target.value),
                          subtotal: Number(e.target.value) * item.unit_price,
                        })
                      }
                    />
                  </TableCell>
                  <TableCell className="py-1">
                    <Input
                      type="number"
                      min={0}
                      step={0.01}
                      value={item.unit_price}
                      className="h-7"
                      onChange={(e) =>
                        onUpdateItem(index, {
                          unit_price: Number(e.target.value),
                          subtotal: item.quantity * Number(e.target.value),
                        })
                      }
                    />
                  </TableCell>
                  <TableCell className="py-1">
                    R$ {Number(item.subtotal).toFixed(2)}
                  </TableCell>
                  <TableCell className="py-1">
                    <Button
                      variant="destructive"
                      size="icon"
                      className="h-6 w-6"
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
    </div>
  );
};

export default BudgetItemsList;
