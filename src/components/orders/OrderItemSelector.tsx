import React from "react";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus } from "lucide-react";
import type { Product } from "@/types/models";
import type { OrderItem } from "@/types/orders";
import ProductSelect from "./ProductSelect";
import QuantityInput from "./QuantityInput";
import { toast } from "sonner";

const itemFormSchema = z.object({
  product_id: z.string().min(1, "Selecione um produto"),
  quantity: z.number().min(1, "A quantidade deve ser maior que 0"),
});

type OrderItemSelectorProps = {
  products: Product[];
  onAddItem: (item: Omit<OrderItem, "id">) => void;
};

const OrderItemSelector: React.FC<OrderItemSelectorProps> = ({ products, onAddItem }) => {
  const form = useForm<z.infer<typeof itemFormSchema>>({
    resolver: zodResolver(itemFormSchema),
    defaultValues: {
      product_id: "",
      quantity: 1,
    },
  });

  const handleSubmit = (values: z.infer<typeof itemFormSchema>) => {
    console.log("🔍 Adding item with values:", values);
    const selectedProduct = products.find(p => p.id === values.product_id);

    if (!selectedProduct) {
      console.error("❌ Produto não encontrado:", values.product_id);
      toast.error("Produto não encontrado");
      return;
    }

    try {
      const newItem: Omit<OrderItem, "id"> = {
        product_id: values.product_id,
        quantity: values.quantity,
        unit_price: selectedProduct.price,
        subtotal: selectedProduct.price * values.quantity,
      };

      console.log("✅ New item to add:", newItem);
      onAddItem(newItem);

      // Reset form after successful addition
      form.reset({
        product_id: "",
        quantity: 1,
      });
    } catch (error) {
      console.error("Erro ao adicionar item:", error);
      toast.error("Erro ao adicionar item ao pedido");
    }
  };

  return (
    <div className="bg-white p-4 border rounded-lg shadow-sm mb-6">
      <Form {...form}>
        <form className="grid md:grid-cols-3 gap-4 items-end">
          <ProductSelect form={form} products={products} />
          <QuantityInput form={form} />
          <Button 
            type="button"  // <-- Corrigido aqui: botão apenas adiciona, não envia form
            onClick={form.handleSubmit(handleSubmit)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Adicionar Item
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default OrderItemSelector;
