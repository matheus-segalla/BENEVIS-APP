
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAccountItems } from "@/hooks/accounts/useAccountItems";
import { useData } from "@/context/DataContext";
import OrderItemSelector from "@/components/orders/OrderItemSelector";
import OrderItemsList from "@/components/orders/OrderItemsList";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";
import type { AccountItem } from "@/types/accounts";

type AddAccountProductFormProps = {
  account: any;
  onSuccess: () => void;
};

const AddAccountProductForm: React.FC<AddAccountProductFormProps> = ({
  account,
  onSuccess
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
        
        // Define proper types for parameters to avoid TypeScript errors
        const params: {
          customer_id_param: string;
          description_param: string;
          amount_param: number;
          type_param: string;
          product_id_param: string;
          quantity_param: number;
          unit_price_param: number;
          retirada_por_param: string;
        } = {
          customer_id_param: account.customer_id,
          description_param: `${productName}`,
          amount_param: item.subtotal,
          type_param: 'debit',
          product_id_param: item.product_id,
          quantity_param: item.quantity,
          unit_price_param: item.unit_price,
          retirada_por_param: item.retirada_por || ""
        };
        
        // Use the add_account_item RPC function with properly typed parameters
        const { error } = await supabase.rpc('add_account_item', params);

        if (error) {
          console.error("Erro ao adicionar item à conta:", error);
          toast.error("Erro ao adicionar item à conta");
          setIsSubmitting(false);
          return;
        }
      }

      toast.success("Produtos adicionados à conta com sucesso");
      resetItems();
      onSuccess();
    } catch (error) {
      console.error("Erro inesperado:", error);
      toast.error("Erro ao adicionar produtos à conta");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Adicionar produtos à conta</h3>
      
      <OrderItemSelector 
        products={products} 
        onAddItem={addItem} 
      />
      
      <OrderItemsList 
        items={items} 
        products={products}
        onRemoveItem={removeItem}
        onUpdateItem={updateItem}
      />
      
      {items.length > 0 && (
        <div className="flex justify-between items-center pt-2">
          <div className="text-xl font-bold">
            Total: R$ {total.toFixed(2)}
          </div>
          <Button 
            onClick={handleAddToAccount} 
            disabled={isSubmitting || items.length === 0}
          >
            Adicionar à conta
          </Button>
        </div>
      )}
    </div>
  );
};

export default AddAccountProductForm;
