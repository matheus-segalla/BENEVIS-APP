
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useData } from "@/context/DataContext";
import { toast } from "@/components/ui/sonner";
import { Loader2 } from "lucide-react";
import type { Order, OrderItem } from "@/types/models";
import CustomerSelection from "./CustomerSelection";
import ProductSelection from "./ProductSelection";
import OrderSummary from "./OrderSummary";

const customerFormSchema = z.object({
  customerType: z.enum(["existing", "new"]),
  customerId: z.string().optional(),
  customerName: z.string().optional(),
  customerAddress: z.string().optional(),
  customerPhone: z.string().optional(),
});

type OrderFormProps = {
  onSuccess?: () => void;
  order?: Order | null;
};

const OrderForm: React.FC<OrderFormProps> = ({ onSuccess, order }) => {
  const { addOrder, updateOrder, findCustomerById } = useData();
  const [orderItems, setOrderItems] = useState<OrderItem[]>(order?.items || []);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof customerFormSchema>>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: {
      customerType: order?.customerId ? "existing" : "new",
      customerId: order?.customerId,
      customerName: order?.customerName,
      customerAddress: order?.customerAddress,
      customerPhone: order?.customerPhone,
    },
  });

  useEffect(() => {
    if (order) {
      setOrderItems(order.items);
      const customerType = order.customerId ? "existing" : "new";
      form.reset({
        customerType,
        customerId: order.customerId,
        customerName: order.customerName,
        customerAddress: order.customerAddress,
        customerPhone: order.customerPhone,
      });
    } else {
      setOrderItems([]);
      form.reset({
        customerType: "existing",
      });
    }
  }, [order, form]);

  const handleAddItem = (item: OrderItem) => {
    setOrderItems([...orderItems, item]);
  };

  const handleRemoveItem = (id: string) => {
    setOrderItems(orderItems.filter((item) => item.id !== id));
  };

  const calculateTotal = () => {
    return orderItems.reduce((total, item) => total + item.quantity * item.unitPrice, 0);
  };

  const handleSubmit = async (values: z.infer<typeof customerFormSchema>) => {
    if (orderItems.length === 0) {
      toast.error("Adicione pelo menos um produto ao pedido");
      return;
    }

    setIsSubmitting(true);
    try {
      const orderData = {
        id: order?.id,
        date: order?.date || new Date(),
        customerId: values.customerType === "existing" ? values.customerId : undefined,
        customerName: values.customerType === "new" ? values.customerName : order?.customerName,
        customerAddress: values.customerType === "new" ? values.customerAddress : order?.customerAddress,
        customerPhone: values.customerType === "new" ? values.customerPhone : order?.customerPhone,
        items: orderItems,
        total: calculateTotal(),
      };

      let success;
      if (order) {
        // Update existing order
        success = await updateOrder(orderData as Order);
      } else {
        // Create new order
        success = await addOrder(orderData);
      }

      if (success) {
        setOrderItems([]);
        form.reset();
        if (onSuccess) {
          onSuccess();
        }
      }
    } catch (error) {
      console.error('Error saving order:', error);
      toast.error(order ? 'Erro ao atualizar pedido' : 'Erro ao criar pedido');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form className="space-y-6" onSubmit={form.handleSubmit(handleSubmit)}>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-6">
              <CustomerSelection form={form} />
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Adicionar Produtos</CardTitle>
                </CardHeader>
                <CardContent>
                  <ProductSelection
                    orderItems={orderItems}
                    onAddItem={handleAddItem}
                    onRemoveItem={handleRemoveItem}
                  />
                </CardContent>
                <OrderSummary items={orderItems} />
              </Card>
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              className="bg-construction-600 hover:bg-construction-700"
              disabled={isSubmitting || orderItems.length === 0}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {order ? "Atualizando pedido..." : "Criando pedido..."}
                </>
              ) : (
                order ? 'Salvar Alterações' : 'Finalizar Pedido'
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default OrderForm;
