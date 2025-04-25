
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";

type Sale = {
  id: string;
  seller: string;
  amount: number;
  created_at: string;
};

export function SalesList() {
  const [sales, setSales] = useState<Sale[]>([]);

  useEffect(() => {
    fetchSales();
  }, []);

  async function fetchSales() {
    try {
      const { data, error } = await supabase
        .from("sales")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setSales(data || []);
    } catch (error) {
      console.error("Error fetching sales:", error);
    }
  }

  if (sales.length === 0) {
    return <p className="text-muted-foreground">Nenhuma venda registrada.</p>;
  }

  return (
    <div className="relative overflow-x-auto">
      <table className="w-full text-sm text-left text-gray-500">
        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3">Data/Hora</th>
            <th scope="col" className="px-6 py-3">Vendedor</th>
            <th scope="col" className="px-6 py-3">Valor</th>
          </tr>
        </thead>
        <tbody>
          {sales.map((sale) => (
            <tr key={sale.id} className="bg-white border-b hover:bg-gray-50">
              <td className="px-6 py-4">
                {format(new Date(sale.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
              </td>
              <td className="px-6 py-4 capitalize">{sale.seller}</td>
              <td className="px-6 py-4">
                {new Intl.NumberFormat("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                }).format(sale.amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
