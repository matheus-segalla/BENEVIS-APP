
import React, { useState } from "react";
import { useAccountItems } from "@/hooks/accounts/useAccountItems";
import { useData } from "@/context/DataContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import ProductSelectionForm from "./forms/ProductSelectionForm";
import AccountItemFormActions from "./forms/AccountItemFormActions";
import type { Database } from "@/integrations/supabase/types";

type AddAccountProductFormProps = {
  account: Database["public"]["Tables"]["accounts"]["Row"];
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
      const payloadItems = items.map((item) => {
        const productName = products.find((p) => p.id === item.product_id)?.name || "Produto";
        return {
          description: productName,
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
          retirada_por: item.retirada_por || "",
        };
      });

      const { error } = await supabase.rpc("add_account_items_batch", {
        p_customer_id: account.customer_id,
        p_items: payloadItems,
      });

      if (error) {
        console.error("Erro ao adicionar itens à conta:", error);
        toast.error("Erro ao adicionar itens à conta", {
          description: error.message,
        });
        return;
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
