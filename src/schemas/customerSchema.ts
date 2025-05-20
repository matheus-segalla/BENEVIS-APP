
import { z } from "zod";

export const customerSchema = z.object({
  name: z.string().min(2, "O nome deve ter pelo menos 2 caracteres"),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  phone: z.string().min(8, "Telefone deve ter pelo menos 8 caracteres").optional().or(z.literal("")),
  address: z.string().optional().or(z.literal("")),
});

// Type to help with form submission
export type CustomerFormValues = z.infer<typeof customerSchema>;
