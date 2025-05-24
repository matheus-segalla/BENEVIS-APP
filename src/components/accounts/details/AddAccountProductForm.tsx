
import React, { useState } from "react";
import { useAccountItems } from "@/hooks/accounts/useAccountItems";
import { useData } from "@/context/DataContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";
import ProductSelectionForm from "./forms/ProductSelectionForm";
import AccountItemFormActions from "./forms/AccountItemFormActions";
import type { AccountItem } from "@/types/accounts";

type AddAccountProductFormProps = {
  account: any;
  onSuccess: () => void;
  compact?: boolean;
};

const AddAccountProductForm: React.FC<AddAccountProductFormProps> = ({
  account,
  onSuccess,
  compact = false
}) => {
  const { products, loadProducts } = useData();
  const {
    items,
    total,
    addItem,
    removeItem,
    updateItem,
    resetItems,
  } = useAccountItems();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddToAccount = async () => {
    if (items.length === 0) {
      toast.error("Adicione pelo menos um produto");
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Add each item as an account_item
      for (const item of items) {
        const productName = products.find(p => p.id === item.product_id)?.name || "Produto";
        
        // Define proper types for parameters
        const params = {
          customer_id_param: account.customer_id,
          description_param: `${productName}`,
          amount_param: item.subtotal,
          type_param: 'debit',
          product_id_param: item.product_id,
          quantity_param: item.quantity,
          unit_price_param: item.unit_price,
          retirada_por_param: item.retirada_por || ""
        };
        
        // Use type assertion to handle the RPC call with explicit typing
        const { data, error } = await (supabase.rpc as any)('add_account_item', params);

        if (error) {
          console.error("Erro ao adicionar item à conta:", error);
          toast.error("Erro ao adicionar item à conta");
          setIsSubmitting(false);
          return;
        }
      }

      toast.success("Produtos adicionados à conta com sucesso");
      resetItems();
      
      // Update both local and parent state
      onSuccess();
    } catch (error) {
      console.error("Erro inesperado:", error);
      toast.error("Erro ao adicionar produtos à conta");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 overflow-visible relative z-10">
      <ProductSelectionForm
        items={items}
        onAddItem={addItem}
        onRemoveItem={removeItem}
        onUpdateItem={updateItem}
        total={total}
        compact={compact}
      />
      
      <AccountItemFormActions 
        onSubmit={handleAddToAccount}
        isSubmitting={isSubmitting}
        itemCount={items.length}
      />
    </div>
  );
};

export default AddAccountProductForm;
