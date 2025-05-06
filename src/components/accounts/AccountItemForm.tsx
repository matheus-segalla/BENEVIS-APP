
import React, { useState, useEffect } from "react";
import { useData } from "@/context/DataContext";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import type { AccountItem, Product } from "@/types/models";
import ProductSelectionForm from "./ProductSelectionForm";
import ItemDetailsForm from "./ItemDetailsForm";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  accountId: string;
  itemToEdit: AccountItem | null;
};

const AccountItemForm = ({ isOpen, onClose, accountId, itemToEdit }: Props) => {
  const { products, findProductById } = useData();
  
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
          <ProductSelectionForm
            products={products}
            selectedProduct={selectedProduct}
            handleSelectProduct={handleSelectProduct}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            hasSelected={hasSelected}
            setHasSelected={setHasSelected}
            isAddingProduct={isAddingProduct}
            setIsAddingProduct={setIsAddingProduct}
            description={description}
            setDescription={setDescription}
          />

          <ItemDetailsForm
            quantity={quantity}
            setQuantity={setQuantity}
            unitPrice={unitPrice}
            setUnitPrice={setUnitPrice}
            description={description}
            setDescription={setDescription}
            retiradaPor={retiradaPor}
            setRetiradaPor={setRetiradaPor}
            subtotal={subtotal}
          />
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
