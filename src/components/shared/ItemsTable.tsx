
import React from "react";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2, MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/format";
import { calculateItemSubtotal, parseDecimalInput, roundCurrency } from "@/lib/money";
import type { SharedItemsTableProps, GenericItem, AnyItemType } from "@/types/shared";

const ItemsTable: React.FC<SharedItemsTableProps> = ({ 
  items, 
  getProductName,
  getProductUnit = () => "un",
  showActions = true,
  onRemoveItem,
  onUpdateItem,
  className,
  editable = true
}) => {
  if (!items || items.length === 0) {
    return (
      <div className="text-center p-4 border rounded-lg bg-muted/20">
        <p className="text-sm text-muted-foreground">Nenhum item encontrado</p>
      </div>
    );
  }

  const handleRemoveItem = (index: number) => {
    if (onRemoveItem) {
      onRemoveItem(index);
    }
  };

  const handleUpdateItem = (index: number, updates: Partial<GenericItem>) => {
    if (onUpdateItem && editable) {
      onUpdateItem(index, updates);
    }
  };

  const handleQuantityChange = (index: number, raw: string, unitPrice: number) => {
    const qty = parseDecimalInput(raw, 3);
    const safeQty = Number.isFinite(qty) && qty >= 0 ? qty : 0;
    handleUpdateItem(index, {
      quantity: safeQty,
      subtotal: calculateItemSubtotal(safeQty, unitPrice),
    });
  };

  const handlePriceChange = (index: number, raw: string, quantity: number) => {
    const price = roundCurrency(parseDecimalInput(raw, 2));
    const safePrice = Number.isFinite(price) && price >= 0 ? price : 0;
    handleUpdateItem(index, {
      unit_price: safePrice,
      subtotal: calculateItemSubtotal(quantity, safePrice),
    });
  };

  const getItemKey = (item: AnyItemType, index: number) => {
    return 'id' in item && item.id ? item.id : `item-${index}`;
  };

  const getItemSubtotal = (item: AnyItemType): number => {
    if ('subtotal' in item && typeof item.subtotal === 'number') {
      return item.subtotal;
    }
    return item.quantity * item.unit_price;
  };

  return (
    <div className={className}>
      {/* Mobile Editable Cards (zero horizontal scroll on iPhone) */}
      <div className="md:hidden space-y-3">
        {items.map((item, index) => (
          <div
            key={getItemKey(item, index)}
            className="rounded-xl border border-gray-200 bg-white p-3.5 space-y-3 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm text-gray-900 leading-snug">
                  {getProductName(item.product_id)}
                </p>
                <span className="text-xs text-muted-foreground">
                  Unidade: {getProductUnit(item.product_id)}
                </span>
              </div>
              {showActions && onRemoveItem && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Remover item"
                  onClick={() => handleRemoveItem(index)}
                  className="h-10 w-10 border-red-200 text-red-600 hover:bg-red-50 shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>

            {onUpdateItem && editable ? (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <Label className="text-xs text-muted-foreground">Qtd.</Label>
                    <Input
                      type="number"
                      inputMode="decimal"
                      min="0.001"
                      step="0.001"
                      className="mt-1 h-11 tabular-nums"
                      value={Number.isFinite(item.quantity) && item.quantity > 0 ? item.quantity : ""}
                      onChange={(e) => handleQuantityChange(index, e.target.value, item.unit_price)}
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Preço Unit.</Label>
                    <Input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      className="mt-1 h-11 tabular-nums"
                      value={Number.isFinite(item.unit_price) ? item.unit_price : ""}
                      onChange={(e) => handlePriceChange(index, e.target.value, item.quantity)}
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">Observação</Label>
                  <Textarea
                    placeholder="Observação do item"
                    className="mt-1 min-h-[44px] py-2 resize-none"
                    value={item.observation || ""}
                    onChange={(e) => handleUpdateItem(index, { observation: e.target.value })}
                    rows={1}
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between text-xs text-gray-600 tabular-nums">
                <span>
                  {item.quantity} {getProductUnit(item.product_id)} × {formatCurrency(item.unit_price)}
                </span>
              </div>
            )}

            {!onUpdateItem && item.observation && (
              <div className="text-xs text-gray-500 italic flex items-center gap-1">
                <MessageCircle className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                <span>Obs: {item.observation}</span>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <span className="text-xs text-muted-foreground">Subtotal</span>
              <span className="text-sm font-bold text-gray-900 tabular-nums">
                {formatCurrency(getItemSubtotal(item))}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-hidden border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[12%]">Qtd</TableHead>
              <TableHead className="w-[8%]">Unid.</TableHead>
              <TableHead className="w-[24%]">Produto</TableHead>
              <TableHead className="w-[21%]">Observação</TableHead>
              <TableHead className="w-[15%]">Preço Unit.</TableHead>
              <TableHead className="w-[15%]">Subtotal</TableHead>
              {showActions && <TableHead className="w-[5%]"></TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item, index) => (
              <TableRow key={getItemKey(item, index)}>
                <TableCell>
                  {onUpdateItem && editable ? (
                    <Input
                      type="number"
                      inputMode="decimal"
                      min="0.001"
                      step="0.001"
                      className="w-24 tabular-nums"
                      value={Number.isFinite(item.quantity) && item.quantity > 0 ? item.quantity : ""}
                      onChange={(e) => handleQuantityChange(index, e.target.value, item.unit_price)}
                    />
                  ) : (
                    <span className="tabular-nums">{item.quantity}</span>
                  )}
                </TableCell>
                <TableCell>{getProductUnit(item.product_id)}</TableCell>
                <TableCell>
                  <div>
                    {getProductName(item.product_id)}
                    {!onUpdateItem && item.observation && (
                      <div className="text-sm text-gray-500 italic mt-1">
                        <span className="flex items-center gap-1">
                          <MessageCircle className="h-3.5 w-3.5 text-blue-500" />
                          <span>Obs: {item.observation}</span>
                        </span>
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {onUpdateItem && editable ? (
                    <Textarea
                      placeholder="Observação"
                      className="min-h-0 h-9 py-1 resize-none"
                      value={item.observation || ""}
                      onChange={(e) => handleUpdateItem(index, { observation: e.target.value })}
                      rows={1}
                    />
                  ) : (
                    <span className="text-sm text-gray-500 italic">
                      {item.observation || ""}
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  {onUpdateItem && editable ? (
                    <Input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      className="w-24 tabular-nums"
                      value={Number.isFinite(item.unit_price) ? item.unit_price : ""}
                      onChange={(e) => handlePriceChange(index, e.target.value, item.quantity)}
                    />
                  ) : (
                    <span className="tabular-nums">{formatCurrency(item.unit_price)}</span>
                  )}
                </TableCell>
                <TableCell className="tabular-nums font-medium whitespace-nowrap">
                  {formatCurrency(getItemSubtotal(item))}
                </TableCell>
                {showActions && onRemoveItem && (
                  <TableCell>
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      aria-label="Remover item"
                      onClick={() => handleRemoveItem(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default ItemsTable;
