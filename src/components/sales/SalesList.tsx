import { useEffect, useState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

// Ajuste no tipo: id agora é do tipo string (para UUID)
type Sale = {
  id: string; // Agora o ID é tratado como string
  seller: string;
  amount: number;
  created_at: string;
};

export function SalesList() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSales();
  }, []);

  async function fetchSales() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("sales")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setSales(data || []);
    } catch (error) {
      console.error("Error fetching sales:", error);
      toast.error("Erro ao carregar vendas");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) { // O ID é string (UUID)
    try {
      console.log("Attempting to delete sale with ID:", id); // Log do ID de exclusão
      
      const { data, error } = await supabase
        .from("sales")
        .delete()
        .eq("id", id);

      // Verifique se há um erro na resposta
      if (error) {
        console.error("Delete error:", error);
        toast.error("Erro ao excluir venda");
        return;
      }

      if (data && data.length === 0) {
        console.error("Nenhuma venda encontrada com o ID:", id);
        toast.error("Venda não encontrada no banco de dados");
        return;
      }

      console.log("Sale deleted successfully from database");

      // Após excluir com sucesso, atualizamos a lista local de vendas
      setSales((prevSales) => prevSales.filter(sale => sale.id !== id));
      toast.success("Venda excluída com sucesso");
    } catch (error) {
      console.error("Error deleting sale:", error);
      toast.error("Erro ao excluir venda");
    }
  }

  if (loading) {
    return <p className="text-muted-foreground">Carregando vendas...</p>;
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
            <th scope="col" className="px-6 py-3">Ações</th>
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
              <td className="px-6 py-4">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                      <AlertDialogDescription>
                        Tem certeza que deseja excluir esta venda? Esta ação não pode ser desfeita.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction 
                        onClick={() => handleDelete(sale.id)} // Passando ID como string
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Excluir
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
