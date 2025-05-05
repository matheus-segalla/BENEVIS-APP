
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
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
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

const formSchema = z.object({
  seller: z.enum(["matheus", "marcos", "vinicius", "alexandre"], {
    required_error: "Selecione um vendedor",
  }),
  amount: z.preprocess(
    (val) => {
      // Ensure we're converting string to number
      const processed = parseFloat(val as string);
      return isNaN(processed) ? 0 : processed;
    },
    z.number({
      required_error: "Informe o valor da venda",
      invalid_type_error: "O valor deve ser numérico",
    }).positive("O valor deve ser positivo")
  ),
});

interface SalesFormProps {
  onSaleRegistered: () => void;
}

export function SalesForm({ onSaleRegistered }: SalesFormProps) {
  const [loading, setLoading] = useState(false);
  const [key, setKey] = useState(0); // Add a key to force Select component re-render

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      seller: undefined,
      amount: undefined,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      setLoading(true);

      const salesData = {
        seller: values.seller,
        amount: values.amount,
        created_at: new Date().toISOString(),
      };

      const { error } = await supabase.from("sales").insert(salesData);

      if (error) throw error;

      toast.success("Venda registrada com sucesso!");
      
      // Reset the form completely
      form.reset({
        seller: undefined,
        amount: undefined
      });
      
      // Force re-render of Select component
      setKey(prevKey => prevKey + 1);
      
      // Chama o callback para atualizar a lista de vendas
      onSaleRegistered();
    } catch (error) {
      toast.error("Erro ao registrar a venda");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Campo do Vendedor */}
          <FormField
            control={form.control}
            name="seller"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Vendedor</FormLabel>
                <FormControl>
                  <Select 
                    key={key} 
                    onValueChange={field.onChange} 
                    value={field.value}
                    defaultValue={undefined}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um vendedor" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="matheus">Matheus</SelectItem>
                      <SelectItem value="marcos">Marcos</SelectItem>
                      <SelectItem value="vinicius">Vinicius</SelectItem>
                      <SelectItem value="alexandre">Alexandre</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Campo do Valor */}
          <FormField
            control={form.control}
            name="amount"
            render={({ field: { value, onChange, ...field } }) => (
              <FormItem>
                <FormLabel>Valor da Venda</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={value === undefined ? "" : value}
                    onChange={(e) => onChange(e.target.value)}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button type="submit" disabled={loading}>
          Registrar Venda
        </Button>
      </form>
    </Form>
  );
}
