
import { useEffect, useState } from "react";
import { format, isSameDay, parseISO, subDays, isAfter } from "date-fns";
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
import OrderHistoryToggle from "@/components/orders/OrderHistoryToggle";

type Sale = {
  id: string;
  seller: string;
  amount: number;
  created_at: string;
};

interface SalesListProps {
  refreshTrigger?: number;
  showValues?: boolean; // Adicionando a propriedade showValues como opcional
}

export function SalesList({ refreshTrigger = 0, showValues = true }: SalesListProps) {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePeriod, setActivePeriod] = useState<'today' | 'recent' | 'all'>('today');

  useEffect(() => {
    fetchSales();
  }, [refreshTrigger]); // Recarrega quando refreshTrigger mudar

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
      console.error("Erro ao buscar vendas:", error);
      toast.error("Erro ao carregar vendas");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      console.log("Tentando excluir venda com ID:", id);

      const { error } = await supabase
        .from("sales")
        .delete()
        .match({ id });

      if (error) {
        console.error("Erro ao excluir:", error);
        toast.error("Erro ao excluir venda");
        return;
      }

      setSales((prevSales) => prevSales.filter(sale => sale.id !== id));
      toast.success("Venda excluída com sucesso");
    } catch (error) {
      console.error("Erro inesperado ao excluir venda:", error);
      toast.error("Erro inesperado ao excluir venda");
    }
  }

  const filterSalesByPeriod = () => {
    const now = new Date();
    const threeDaysAgo = subDays(now, 3);
    
    switch (activePeriod) {
      case 'today':
        return sales.filter(sale => {
          const saleDate = new Date(sale.created_at);
          return isSameDay(saleDate, now);
        });
      case 'recent':
        return sales.filter(sale => {
          const saleDate = new Date(sale.created_at);
          return isAfter(saleDate, threeDaysAgo) && !isSameDay(saleDate, now);
        });
      case 'all':
      default:
        return sales;
    }
  };

  const filteredSales = filterSalesByPeriod();

  if (loading) {
    return <p className="text-muted-foreground">Carregando vendas...</p>;
  }

  if (sales.length === 0) {
    return <p className="text-muted-foreground">Nenhuma venda registrada.</p>;
  }

  return (
    <div>
      <OrderHistoryToggle
        activePeriod={activePeriod}
        onPeriodChange={setActivePeriod}
      />
      
      {filteredSales.length === 0 ? (
        <p className="text-muted-foreground py-4">Nenhuma venda encontrada no período selecionado.</p>
      ) : (
        <div className="relative overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs bg-gray-100">
              <tr>
                <th scope="col" className="px-6 py-3 font-semibold text-black">Data/Hora</th>
                <th scope="col" className="px-6 py-3 font-semibold text-black">Vendedor</th>
                <th scope="col" className="px-6 py-3 font-semibold text-black">Valor</th>
                <th scope="col" className="px-6 py-3 font-semibold text-black">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredSales.map((sale) => (
                <tr key={sale.id} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-4">
                    {format(new Date(sale.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                  </td>
                  <td className="px-6 py-4 capitalize">{sale.seller}</td>
                  <td className="px-6 py-4">
                    {showValues ? (
                      new Intl.NumberFormat("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      }).format(sale.amount)
                    ) : (
                      <span className="blur-sm select-none">R$ XXX,XX</span>
                    )}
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
                            onClick={() => handleDelete(sale.id)}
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
      )}
    </div>
  );
}
