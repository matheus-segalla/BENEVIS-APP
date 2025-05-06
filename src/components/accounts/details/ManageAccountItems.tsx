
import React, { useState } from "react";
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
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

type ManageAccountItemsProps = {
  items: any[];
  account: any;
  onItemsChange: () => void;
  products: any[];
};

const ManageAccountItems: React.FC<ManageAccountItemsProps> = ({
  items,
  account,
  onItemsChange,
  products
}) => {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editForm, setEditForm] = useState({
    quantity: 0,
    unit_price: 0,
  });

  const getProductName = (productId: string) => {
    return products.find(p => p.id === productId)?.name || "Produto não encontrado";
  };

  const handleOpenDeleteDialog = (item: any) => {
    setSelectedItem(item);
    setIsDeleteDialogOpen(true);
  };

  const handleOpenEditDialog = (item: any) => {
    setSelectedItem(item);
    setEditForm({
      quantity: item.quantity || 0,
      unit_price: item.unit_price || 0,
    });
    setIsEditDialogOpen(true);
  };

  const handleDeleteItem = async () => {
    if (!selectedItem) return;
    
    setIsSubmitting(true);
    try {
      // Revert the impact of this item on account balance
      const newBalance = account.balance - (selectedItem.type === 'debit' ? selectedItem.amount : -selectedItem.amount);
      
      // Update account balance
      const { error: updateAccountError } = await supabase
        .from('accounts')
        .update({ balance: newBalance })
        .eq('id', account.id);
        
      if (updateAccountError) {
        console.error("Error updating account balance:", updateAccountError);
        toast.error("Erro ao atualizar o saldo da conta");
        return;
      }
      
      // Delete the item
      const { error: deleteItemError } = await supabase
        .from('account_items')
        .delete()
        .eq('id', selectedItem.id);
        
      if (deleteItemError) {
        console.error("Error deleting account item:", deleteItemError);
        toast.error("Erro ao excluir item da conta");
        return;
      }
      
      toast.success("Item removido com sucesso");
      onItemsChange();
    } catch (err) {
      console.error("Error in delete operation:", err);
      toast.error("Erro ao processar a operação");
    } finally {
      setIsSubmitting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  const handleUpdateItem = async () => {
    if (!selectedItem) return;
    
    setIsSubmitting(true);
    try {
      const newSubtotal = editForm.quantity * editForm.unit_price;
      
      // Calculate the difference in amount
      const amountDifference = newSubtotal - selectedItem.amount;
      
      // Update account balance
      const newBalance = account.balance + (selectedItem.type === 'debit' ? amountDifference : -amountDifference);
      
      const { error: updateAccountError } = await supabase
        .from('accounts')
        .update({ balance: newBalance })
        .eq('id', account.id);
        
      if (updateAccountError) {
        console.error("Error updating account balance:", updateAccountError);
        toast.error("Erro ao atualizar o saldo da conta");
        return;
      }
      
      // Update the item
      const { error: updateItemError } = await supabase
        .from('account_items')
        .update({
          quantity: editForm.quantity,
          unit_price: editForm.unit_price,
          amount: newSubtotal
        })
        .eq('id', selectedItem.id);
        
      if (updateItemError) {
        console.error("Error updating account item:", updateItemError);
        toast.error("Erro ao atualizar item da conta");
        return;
      }
      
      toast.success("Item atualizado com sucesso");
      onItemsChange();
    } catch (err) {
      console.error("Error in update operation:", err);
      toast.error("Erro ao processar a operação");
    } finally {
      setIsSubmitting(false);
      setIsEditDialogOpen(false);
    }
  };

  // Filter for only debit items with product information
  const productItems = items.filter(item => 
    item.type === 'debit' && item.product_id
  );

  if (productItems.length === 0) {
    return <p className="text-muted-foreground">Nenhum produto retirado pelo cliente</p>;
  }

  return (
    <>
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
            {productItems.map((item) => (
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
                      onClick={() => handleOpenEditDialog(item)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={() => handleOpenDeleteDialog(item)}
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar exclusão</DialogTitle>
          </DialogHeader>
          <p>Tem certeza que deseja excluir este item da conta?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDeleteItem} disabled={isSubmitting}>
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar item</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="product">Produto</Label>
              <Input 
                id="product" 
                value={selectedItem?.product_id ? getProductName(selectedItem.product_id) : ''} 
                disabled 
              />
            </div>
            
            <div>
              <Label htmlFor="quantity">Quantidade</Label>
              <Input 
                id="quantity" 
                type="number" 
                value={editForm.quantity}
                onChange={(e) => setEditForm({...editForm, quantity: parseFloat(e.target.value)})}
              />
            </div>
            
            <div>
              <Label htmlFor="unit_price">Preço unitário</Label>
              <Input 
                id="unit_price" 
                type="number" 
                step="0.01" 
                value={editForm.unit_price}
                onChange={(e) => setEditForm({...editForm, unit_price: parseFloat(e.target.value)})}
              />
            </div>
            
            <div>
              <Label>Total</Label>
              <div className="p-2 border rounded bg-muted">
                R$ {(editForm.quantity * editForm.unit_price).toFixed(2)}
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={isSubmitting}>Cancelar</Button>
            </DialogClose>
            <Button onClick={handleUpdateItem} disabled={isSubmitting}>Salvar alterações</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ManageAccountItems;
