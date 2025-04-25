
import React from "react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import type { Product } from "@/types/models";
import type { OrderItem } from "@/types/orders";
import { Plus } from "lucide-react";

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
    const product = products.find(p => p.id === values.product_id);
    if (product) {
      const newItem: Omit<OrderItem, "id"> = {
        product_id: values.product_id,
        quantity: values.quantity,
        unit_price: product.price,
        subtotal: product.price * values.quantity,
      };
      onAddItem(newItem);
      form.reset();
    }
  };

  return (
    <div className="bg-white p-4 border rounded-lg shadow-sm mb-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="grid md:grid-cols-3 gap-4 items-end">
          <FormField
            control={form.control}
            name="product_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Produto</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um produto" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantidade</FormLabel>
                <Input
                  type="number"
                  min="1"
                  {...field}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                />
              </FormItem>
            )}
          />

          <Button type="submit">
            <Plus className="w-4 h-4 mr-2" />
            Adicionar Item
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default OrderItemSelector;
