
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useData } from "@/context/DataContext";
import type { Order, OrderItem } from "@/types/orders";
import OrderItemSelector from "./OrderItemSelector";
import OrderItemsList from "./OrderItemsList";

const formSchema = z.object({
  customer_id: z.string().min(1, "Selecione um cliente"),
  order_date: z.date(),
});

type OrderFormProps = {
  order?: Order;
  onSubmitSuccess?: () => void;
};

const OrderForm: React.FC<OrderFormProps> = ({ order, onSubmitSuccess }) => {
  const { customers, products, addOrder, updateOrder } = useData();
  const [items, setItems] = useState<OrderItem[]>([]);
  const [total, setTotal] = useState(0);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customer_id: order?.customer_id || "",
      order_date: order?.order_date ? new Date(order.order_date) : new Date(),
    },
  });

  useEffect(() => {
    if (order?.items) {
      setItems(order.items);
    }
  }, [order]);

  useEffect(() => {
    const newTotal = items.reduce((sum, item) => sum + (item.subtotal || 0), 0);
    setTotal(newTotal);
  }, [items]);

  const handleAddItem = (newItem: Omit<OrderItem, "id">) => {
    setItems([...items, newItem as OrderItem]);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (items.length === 0) {
      form.setError("root", {
        message: "Adicione pelo menos um item ao pedido",
      });
      return;
    }

    const orderData: Omit<Order, "id"> = {
      customer_id: values.customer_id,
      order_date: values.order_date,
      total,
    };

    let success;
    if (order?.id) {
      success = await updateOrder(order.id, orderData, items);
    } else {
      const newOrder = await addOrder(orderData, items);
      success = !!newOrder;
    }

    if (success && onSubmitSuccess) {
      onSubmitSuccess();
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="customer_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cliente</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um cliente" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="order_date"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Data do Pedido</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        className={cn(
                          "pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "dd/MM/yyyy")
                        ) : (
                          <span>Selecione uma data</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      initialFocus
                      className={cn("p-3 pointer-events-auto")}
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-4">
          <OrderItemSelector products={products} onAddItem={handleAddItem} />
          <OrderItemsList
            items={items}
            products={products}
            onRemoveItem={handleRemoveItem}
          />

          <div className="flex justify-end">
            <div className="text-xl font-bold">
              Total: R$ {total.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit">
            {order ? "Atualizar Pedido" : "Criar Pedido"}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default OrderForm;
