
import React from "react";
import { Product } from "@/types/models";
import { ReceiptItem } from "@/types/receipts";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Trash } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card } from "@/components/ui/card";

type ReceiptItemsListProps = {
  items: ReceiptItem[];
  products: Product[];
  onRemoveItem: (index: number) => void;
  onUpdateItem: (index: number, updated: Partial<ReceiptItem>) => void;
};

const ReceiptItemsList: React.FC<ReceiptItemsListProps> = ({
  items,
  products,
  onRemoveItem,
  onUpdateItem,
}) => {
  if (items.length === 0) {
    return (
      <div className="text-center py-6 border border-dashed rounded-lg border-receipt-200 bg-receipt-50/30">
        <p className="text-receipt-600">Nenhum item adicionado</p>
      </div>
    );
  }

  const getProductName = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };

  const getProductUnit = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    return product ? product.unit || "un" : "un";
  };

  return (
    <Card className="overflow-hidden border-receipt-100">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-receipt-50">
            <TableRow>
              <TableHead>Produto</TableHead>
              <TableHead className="w-[120px]">Qtd</TableHead>
              <TableHead className="w-[120px]">Preço Un</TableHead>
              <TableHead className="w-[120px]">Subtotal</TableHead>
              <TableHead className="w-[100px] text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item, index) => (
              <TableRow key={index} className="hover:bg-receipt-50/30">
                <TableCell>
                  <div className="space-y-1">
                    <div className="font-medium text-receipt-800">{getProductName(item.product_id)}</div>
                    <Textarea
                      placeholder="Observação (opcional)"
                      className="h-16 resize-none text-sm border-receipt-200 focus-visible:ring-receipt-300"
                      value={item.observation || ""}
                      onChange={(e) => onUpdateItem(index, { observation: e.target.value })}
                    />
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={item.quantity}
                      onChange={(e) => {
                        const newQuantity = parseFloat(e.target.value) || 0;
                        const newSubtotal = newQuantity * item.unit_price;
                        onUpdateItem(index, { 
                          quantity: newQuantity,
                          subtotal: newSubtotal
                        });
                      }}
                      className="w-full border-receipt-200 focus-visible:ring-receipt-300"
                    />
                    <span className="text-sm text-receipt-600">{getProductUnit(item.product_id)}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={item.unit_price}
                    onChange={(e) => {
                      const newUnitPrice = parseFloat(e.target.value) || 0;
                      const newSubtotal = item.quantity * newUnitPrice;
                      onUpdateItem(index, { 
                        unit_price: newUnitPrice,
                        subtotal: newSubtotal
                      });
                    }}
                    className="w-full border-receipt-200 focus-visible:ring-receipt-300"
                  />
                </TableCell>
                <TableCell className="font-medium text-receipt-800">
                  {formatCurrency(item.subtotal)}
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onRemoveItem(index)}
                    className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
};

export default ReceiptItemsList;
