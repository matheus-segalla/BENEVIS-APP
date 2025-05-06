
import React, { useState, useEffect } from "react";
import { useData } from "@/context/DataContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/format";
import { toast } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import ProductSearch from "../orders/ProductSearch";
import { format } from "date-fns";
import type { AccountItem, Product } from "@/types/models";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  accountId: string;
  itemToEdit: AccountItem | null;
};

const AccountItemForm = ({ isOpen, onClose, accountId, itemToEdit }: Props) => {
  const { products, findProductById, addItemToAccount } = useData();
  
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState(0);
  const [retiradaPor, setRetiradaPor] = useState("");
  const [subtotal, setSubtotal] = useState(0);
  const [description, setDescription] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [hasSelected, setHasSelected] = useState(false);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  
  // Set form values if editing
  useEffect(() => {
    if (itemToEdit) {
      if (itemToEdit.productId) {
        const product = findProductById(itemToEdit.productId);
        setSelectedProduct(product || null);
      }
      setQuantity(itemToEdit.quantity || 1);
      setUnitPrice(itemToEdit.unit_price || 0);
      setRetiradaPor(itemToEdit.retirada_por || "");
      setDescription(itemToEdit.description);
      setSubtotal(itemToEdit.amount);
      
      if (selectedProduct) {
        setSearchTerm(selectedProduct.name);
        setHasSelected(true);
      }
    }
  }, [itemToEdit, findProductById]);

  // Calculate subtotal when quantity or unitPrice changes
  useEffect(() => {
    setSubtotal(quantity * unitPrice);
  }, [quantity, unitPrice]);

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setUnitPrice(product.price);
    setDescription(`${product.name} (${product.unit})`);
    setHasSelected(true);
  };
  
  const handleSubmit = async () => {
    try {
      if (!description) {
        toast.error("Por favor, informe uma descrição");
        return;
      }
      
      if (subtotal <= 0) {
        toast.error("O valor do item deve ser maior que zero");
        return;
      }

      const itemData = {
        product_id: selectedProduct?.id,
        quantity,
        unit_price: unitPrice,
        description,
        amount: subtotal,
        type: 'debit' as const,
        retirada_por: retiradaPor,
      };

      if (itemToEdit) {
        // Update existing item
        const { error } = await supabase
          .from('account_items')
          .update(itemData)
          .eq('id', itemToEdit.id);
          
        if (error) throw error;
        toast.success("Item atualizado com sucesso");
      } else {
        // Create new item
        const { error } = await supabase
          .from('account_items')
          .insert([{
            ...itemData,
            account_id: accountId,
            subtotal,
          }]);
          
        if (error) throw error;
        toast.success("Item adicionado com sucesso");
      }

      // Reset form and close dialog
      resetForm();
      onClose();
      
    } catch (error) {
      console.error("Erro ao salvar item:", error);
      toast.error("Erro ao salvar item");
    }
  };

  const resetForm = () => {
    setSelectedProduct(null);
    setQuantity(1);
    setUnitPrice(0);
    setRetiradaPor("");
    setSubtotal(0);
    setDescription("");
    setSearchTerm("");
    setHasSelected(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {itemToEdit ? "Editar Item" : "Adicionar Item à Conta"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Produto</Label>
            <ProductSearch
              products={products}
              onSelectProduct={handleSelectProduct}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              hasSelected={hasSelected}
              setHasSelected={setHasSelected}
              onClickAddProduct={() => setIsAddingProduct(true)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantidade</Label>
              <Input
                id="quantity"
                type="number"
                min="0.1"
                step="0.1"
                value={quantity}
                onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="unit-price">Preço Unitário</Label>
              <Input
                id="unit-price"
                type="number"
                min="0"
                step="0.01"
                value={unitPrice}
                onChange={(e) => setUnitPrice(parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descrição do item"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="retirada-por">Quem Retirou</Label>
            <Input
              id="retirada-por"
              value={retiradaPor}
              onChange={(e) => setRetiradaPor(e.target.value)}
              placeholder="Nome de quem retirou o produto"
            />
          </div>

          <div className="pt-2">
            <div className="flex justify-between">
              <span className="font-medium">Subtotal:</span>
              <span className="font-bold">{formatCurrency(subtotal)}</span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={subtotal <= 0 || !description}>
            {itemToEdit ? "Atualizar" : "Adicionar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AccountItemForm;
