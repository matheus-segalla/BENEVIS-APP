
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
import { formatCurrency } from "@/lib/format";
import type { SharedItemsTableProps, GenericItem, AnyItemType } from "@/types/shared";

const ItemsTable: React.FC<SharedItemsTableProps> = ({ 
  items, 
  getProductName,
  getProductUnit = () => "un",
  showActions = true,
  onRemoveItem,
  onUpdateItem
}) => {
  if (!items || items.length === 0) {
    return (
      <div className="text-center p-4 border rounded-md bg-muted/20">
        <p className="text-muted-foreground">Nenhum item encontrado</p>
      </div>
    );
  }

  const handleRemoveItem = (index: number) => {
    if (onRemoveItem) {
      console.log("ItemsTable: Calling onRemoveItem for index", index);
      onRemoveItem(index);
    }
  };

  const handleUpdateItem = (index: number, updates: Partial<GenericItem>) => {
    if (onUpdateItem) {
      console.log(`ItemsTable: Updating item at index ${index} with:`, updates);
      onUpdateItem(index, updates);
    }
  };

  // Helper function to safely get item ID or generate a temporary one for rendering
  const getItemKey = (item: AnyItemType, index: number) => {
    return 'id' in item && item.id ? item.id : `item-${index}`;
  };

  // Helper function to safely get subtotal
  const getItemSubtotal = (item: AnyItemType): number => {
    if ('subtotal' in item && typeof item.subtotal === 'number') {
      return item.subtotal;
    }
    // For BudgetItem that might not have subtotal directly
    return item.quantity * item.unit_price;
  };

  return (
    <div className="overflow-hidden border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[10%]">Qtd</TableHead>
            <TableHead className="w-[10%]">Unid.</TableHead>
            <TableHead className="w-[25%]">Produto</TableHead>
            <TableHead className="w-[20%]">Observação</TableHead>
            <TableHead className="w-[15%]">Preço Unit.</TableHead>
            <TableHead className="w-[15%]">Subtotal</TableHead>
            {showActions && <TableHead className="w-[5%]"></TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item, index) => (
            <TableRow key={getItemKey(item, index)}>
              <TableCell>
                {onUpdateItem ? (
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    className="w-24"
                    value={item.quantity}
                    onChange={(e) => {
                      const newQuantity = parseFloat(e.target.value) || 0;
                      console.log(`ItemsTable: Changing quantity to ${newQuantity}`);
                      handleUpdateItem(index, { 
                        quantity: newQuantity,
                        subtotal: newQuantity * item.unit_price
                      });
                    }}
                  />
                ) : (
                  item.quantity
                )}
              </TableCell>
              <TableCell>
                {getProductUnit(item.product_id)}
              </TableCell>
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
                {onUpdateItem && (
                  <Textarea
                    placeholder="Observação"
                    className="min-h-0 h-9 py-1 resize-none text-sm"
                    value={item.observation || ""}
                    onChange={(e) => {
                      console.log(`ItemsTable: Changing observation to ${e.target.value}`);
                      handleUpdateItem(index, { observation: e.target.value });
                    }}
                    rows={1}
                  />
                )}
              </TableCell>
              <TableCell>
                {onUpdateItem ? (
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    className="w-24"
                    value={item.unit_price}
                    onChange={(e) => {
                      const newPrice = parseFloat(e.target.value) || 0;
                      console.log(`ItemsTable: Changing price to ${newPrice}`);
                      handleUpdateItem(index, { 
                        unit_price: newPrice,
                        subtotal: item.quantity * newPrice
                      });
                    }}
                  />
                ) : (
                  formatCurrency(item.unit_price)
                )}
              </TableCell>
              <TableCell>
                {formatCurrency(getItemSubtotal(item))}
              </TableCell>
              {showActions && onRemoveItem && (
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
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default ItemsTable;
