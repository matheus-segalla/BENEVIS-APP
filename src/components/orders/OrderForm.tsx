import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { useData } from "@/context/DataContext";
import type { Order, OrderItem } from "@/types/orders";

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

  const addItem = () => {
    setItems([
      ...items,
      { product_id: "", quantity: 1, unit_price: 0, subtotal: 0 },
    ]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, updates: Partial<OrderItem>) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], ...updates };

    const product = products.find(p => p.id === newItems[index].product_id);
    if (product) {
      const quantity = newItems[index].quantity || 0;
      const unitPrice = newItems[index].unit_price || product.price;
      newItems[index].subtotal = quantity * unitPrice;
    }

    setItems(newItems);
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
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Itens do Pedido</h3>
            <Button type="button" onClick={addItem}>
              <Plus className="w-4 h-4 mr-2" />
              Adicionar Item
            </Button>
          </div>

          {items.map((item, index) => (
            <div key={index} className="grid md:grid-cols-5 gap-4 items-end border-b pb-4">
              <div>
                <FormLabel>Produto</FormLabel>
                <Select
                  value={item.product_id}
                  onValueChange={(value) => {
                    const product = products.find((p) => p.id === value);
                    if (product) {
                      updateItem(index, {
                        product_id: value,
                        unit_price: product.price,
                      });
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um produto" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <FormLabel>Quantidade</FormLabel>
                <Input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(index, { quantity: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <FormLabel>Preço Unitário</FormLabel>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={item.unit_price}
                  onChange={(e) =>
                    updateItem(index, { unit_price: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <FormLabel>Subtotal</FormLabel>
                <Input
                  type="number"
                  value={item.subtotal}
                  disabled
                />
              </div>

              <Button
                type="button"
                variant="destructive"
                onClick={() => removeItem(index)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}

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
