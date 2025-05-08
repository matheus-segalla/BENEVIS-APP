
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
import SalesHistoryToggle from "@/components/sales/SalesHistoryToggle";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Sale = {
  id: string;
  seller: string;
  amount: number;
  created_at: string;
};

interface SalesListProps {
  refreshTrigger?: number;
  showValues?: boolean;
}

export function SalesList({ refreshTrigger = 0, showValues = true }: SalesListProps) {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePeriod, setActivePeriod] = useState<'today' | 'recent' | 'all'>('today');

  useEffect(() => {
    fetchSales();
  }, [refreshTrigger]);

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
      <SalesHistoryToggle
        activePeriod={activePeriod}
        onPeriodChange={setActivePeriod}
      />
      
      {filteredSales.length === 0 ? (
        <p className="text-muted-foreground py-4">Nenhuma venda encontrada no período selecionado.</p>
      ) : (
        <div className="rounded-xl border-2 overflow-hidden mt-4">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted">
                <TableHead className="font-semibold text-black">Data/Hora</TableHead>
                <TableHead className="font-semibold text-black">Vendedor</TableHead>
                <TableHead className="font-semibold text-black">Valor</TableHead>
                <TableHead className="font-semibold text-black">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSales.map((sale) => (
                <TableRow key={sale.id} className="hover:bg-muted/50 group">
                  <TableCell>
                    {format(new Date(sale.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                  </TableCell>
                  <TableCell className="capitalize">{sale.seller}</TableCell>
                  <TableCell className="font-medium">
                    {showValues ? (
                      new Intl.NumberFormat("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      }).format(sale.amount)
                    ) : (
                      <span className="blur-sm select-none">R$ XXX,XX</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm">
                          <Trash2 size={14} className="mr-1" />
                          Excluir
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
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
