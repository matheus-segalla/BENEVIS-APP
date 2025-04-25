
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

// Update Zod schema to ensure amount is correctly parsed as a number
const formSchema = z.object({
  seller: z.enum(["matheus", "marcos", "vinicius", "alexandre"], {
    required_error: "Selecione um vendedor",
  }),
  amount: z.preprocess(
    (val) => parseFloat(val as string), 
    z.number({
      required_error: "Informe o valor da venda",
      invalid_type_error: "O valor deve ser numérico",
    }).positive("O valor deve ser positivo")
  ),
});

export function SalesForm() {
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      seller: undefined,
      amount: "", // Keep as empty string to allow form reset
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      setLoading(true);

      const salesData = {
        seller: values.seller,
        amount: values.amount, // Now correctly typed as number
        created_at: new Date().toISOString(),
      };

      const { error } = await supabase.from("sales").insert(salesData);

      if (error) throw error;

      toast.success("Venda registrada com sucesso!");
      form.reset(); // Reset form after successful submission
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
          <FormField
            control={form.control}
            name="seller"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Vendedor</FormLabel>
                <FormControl>
                  <Select onValueChange={field.onChange} value={field.value}>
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

          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Valor da Venda</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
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
