
import * as z from "zod";
import { SELLERS } from "@/constants/business";

export const budgetSchema = z.object({
  customer_name: z.string().min(1, "Nome obrigatório"),
  customer_phone: z.string().min(1, "Telefone obrigatório"),
  customer_address: z.string().min(1, "Endereço obrigatório"),
  observations: z.string().optional(),
  seller: z.enum(SELLERS).nullable().refine(val => val !== null, {
    message: "Vendedor obrigatório"
  }),
});

export type BudgetFormSchema = z.infer<typeof budgetSchema>;
