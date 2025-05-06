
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
        
        // Log what we're trying to add to help debug
        console.log("Tentando adicionar item à conta:", {
          customer_id: account.customer_id,
          description: productName,
          amount: item.subtotal,
          type: 'debit',
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
          retirada_por: item.retirada_por || ""
        });
        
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
        
        console.log("Item adicionado com sucesso:", data);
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
