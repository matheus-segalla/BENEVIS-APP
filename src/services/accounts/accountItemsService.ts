import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type DbAccount = Database["public"]["Tables"]["accounts"]["Row"];
export type DbAccountItem = Database["public"]["Tables"]["account_items"]["Row"];

export type UpdateAccountItemInput = {
  quantity: number;
  unit_price: number;
  retirada_por: string;
};

export async function deleteAccountItemWithBalance(
  _account: Pick<DbAccount, "id" | "balance">,
  item: Pick<DbAccountItem, "id" | "amount" | "type">
): Promise<{ ok: boolean; error?: string }> {
  const { error } = await supabase.rpc("delete_account_item_atomic", {
    p_item_id: item.id,
  });

  if (error) {
    console.error("Error deleting account item atomically:", error);
    return { ok: false, error: error.message || "Erro ao excluir item da conta" };
  }

  return { ok: true };
}

export async function updateAccountItemWithBalance(
  _account: Pick<DbAccount, "id" | "balance">,
  item: Pick<DbAccountItem, "id" | "amount" | "type">,
  input: UpdateAccountItemInput
): Promise<{ ok: boolean; error?: string }> {
  if (!Number.isFinite(input.quantity) || input.quantity <= 0) {
    return { ok: false, error: "Informe uma quantidade válida maior que zero" };
  }

  if (!Number.isFinite(input.unit_price) || input.unit_price < 0) {
    return { ok: false, error: "Informe um preço unitário válido" };
  }

  const { error } = await supabase.rpc("update_account_item_atomic", {
    p_item_id: item.id,
    p_quantity: input.quantity,
    p_unit_price: input.unit_price,
    p_retirada_por: input.retirada_por || null,
  });

  if (error) {
    console.error("Error updating account item atomically:", error);
    return { ok: false, error: error.message || "Erro ao atualizar item da conta" };
  }

  return { ok: true };
}
