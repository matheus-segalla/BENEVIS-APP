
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
import { Textarea } from "@/components/ui/textarea";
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

  const getProductUnit = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.unit : "un";
  };

  if (items.length === 0) {
    return (
      <div className="border rounded-md px-4 py-2">
        <p className="text-muted-foreground text-sm">
          Nenhum item adicionado ao orçamento.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <div className="relative">
        {/* Fixed Table Header */}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="bg-background sticky top-0 z-10 w-[12%]">Quantidade</TableHead>
              <TableHead className="bg-background sticky top-0 z-10 w-[8%]">Unid.</TableHead>
              <TableHead className="bg-background sticky top-0 z-10 w-[25%]">Produto</TableHead>
              <TableHead className="bg-background sticky top-0 z-10 w-[20%]">Observação</TableHead>
              <TableHead className="bg-background sticky top-0 z-10 w-[15%]">Preço Unitário</TableHead>
              <TableHead className="bg-background sticky top-0 z-10 w-[15%]">Subtotal</TableHead>
              <TableHead className="bg-background sticky top-0 z-10 w-[5%]"></TableHead>
            </TableRow>
          </TableHeader>
        </Table>
        
        {/* Scrollable Table Body */}
        <ScrollArea className="h-[250px]">
          <Table>
            <TableBody>
              {items.map((item, index) => (
                <TableRow key={`${item.product_id}-${index}`}>
                  <TableCell className="py-1">
                    <Input
                      type="number"
                      min={0.1}
                      step={0.1}
                      value={item.quantity}
                      className="h-7 w-20"
                      onChange={(e) =>
                        onUpdateItem(index, {
                          quantity: Number(e.target.value),
                          subtotal: Number(e.target.value) * item.unit_price,
                        })
                      }
                    />
                  </TableCell>
                  <TableCell className="py-1 text-center">
                    {getProductUnit(item.product_id)}
                  </TableCell>
                  <TableCell className="py-1">{getProductName(item.product_id)}</TableCell>
                  <TableCell className="py-1 max-w-[200px]">
                    <Textarea
                      value={item.observation || ""}
                      onChange={(e) => onUpdateItem(index, { observation: e.target.value })}
                      className="resize-none min-h-0 py-1"
                      rows={1}
                      placeholder="Sem observação"
                    />
                  </TableCell>
                  <TableCell className="py-1">
                    <Input
                      type="number"
                      min={0}
                      step={0.01}
                      value={item.unit_price}
                      className="h-7 w-20"
                      onChange={(e) =>
                        onUpdateItem(index, {
                          unit_price: Number(e.target.value),
                          subtotal: item.quantity * Number(e.target.value),
                        })
                      }
                    />
                  </TableCell>
                  <TableCell className="py-1">
                    R$ {(item.quantity * item.unit_price).toFixed(2)}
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
