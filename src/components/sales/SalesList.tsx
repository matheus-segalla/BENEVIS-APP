
import { useEffect, useState } from "react";
import { format, isSameDay, parseISO, subDays, isAfter, startOfWeek, endOfDay, isSameWeek } from "date-fns";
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
import { DateSelector } from "@/components/shared/DateSelector";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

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

const ITEMS_PER_PAGE = 8;

export function SalesList({ refreshTrigger = 0, showValues = true }: SalesListProps) {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePeriod, setActivePeriod] = useState<'today' | 'weekly' | 'all'>('today');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);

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
      // Reset to first page when data changes
      setCurrentPage(1);
    } catch (error) {
      console.error("Erro ao buscar vendas:", error);
      toast.error("Erro ao carregar vendas");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    try {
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
    const startOfCurrentWeek = startOfWeek(now, { weekStartsOn: 1 }); // Segunda-feira
    
    let filteredSales = [...sales];

    // Primeiro, aplicar filtro de período (today, weekly, all)
    switch (activePeriod) {
      case 'today':
        filteredSales = filteredSales.filter(sale => {
          const saleDate = new Date(sale.created_at);
          return isSameDay(saleDate, now);
        });
        break;
      case 'weekly':
        filteredSales = filteredSales.filter(sale => {
          const saleDate = new Date(sale.created_at);
          return isSameWeek(saleDate, now, { weekStartsOn: 1 });
        });
        break;
      // 'all' não precisa de filtro
    }

    // Depois, aplicar filtro por data específica, se selecionada
    if (selectedDate) {
      filteredSales = filteredSales.filter(sale => {
        const saleDate = new Date(sale.created_at);
        return isSameDay(saleDate, selectedDate);
      });
    }
    
    return filteredSales;
  };

  const filteredSales = filterSalesByPeriod();
  const totalPages = Math.max(1, Math.ceil(filteredSales.length / ITEMS_PER_PAGE));
  
  // Garantir que a página atual não exceda o total de páginas
  if (currentPage > totalPages) {
    setCurrentPage(totalPages);
  }
  
  // Paginar os resultados
  const paginatedSales = filteredSales.slice(
    (currentPage - 1) * ITEMS_PER_PAGE, 
    currentPage * ITEMS_PER_PAGE
  );

  // Reset para primeira página ao trocar filtros
  useEffect(() => {
    setCurrentPage(1);
  }, [activePeriod, selectedDate]);

  const handlePeriodChange = (period: 'today' | 'weekly' | 'all') => {
    setActivePeriod(period);
    // Limpar a data específica quando alternar entre períodos
    if (selectedDate) {
      setSelectedDate(undefined);
    }
  };

  if (loading) {
    return <p className="text-muted-foreground">Carregando vendas...</p>;
  }

  if (sales.length === 0) {
    return <p className="text-muted-foreground">Nenhuma venda registrada.</p>;
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
        <SalesHistoryToggle
          activePeriod={activePeriod}
          onPeriodChange={handlePeriodChange}
        />
        
        <DateSelector 
          date={selectedDate}
          onDateChange={setSelectedDate}
          label="Filtrar por data específica"
          className="ml-auto"
        />
      </div>
      
      {filteredSales.length === 0 ? (
        <p className="text-muted-foreground py-4">Nenhuma venda encontrada no período selecionado.</p>
      ) : (
        <>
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
                {paginatedSales.map((sale) => (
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

          {/* Paginação */}
          {totalPages > 1 && (
            <Pagination className="mt-4">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious 
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    className={currentPage <= 1 ? "pointer-events-none opacity-50" : "cursor-pointer"} 
                  />
                </PaginationItem>
                
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum = i + 1;
                  
                  // Se houver muitas páginas, mostrar apenas algumas
                  if (totalPages > 5) {
                    if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                  }
                  
                  return (
                    <PaginationItem key={pageNum}>
                      <PaginationLink
                        onClick={() => setCurrentPage(pageNum)}
                        isActive={currentPage === pageNum}
                        className="cursor-pointer"
                      >
                        {pageNum}
                      </PaginationLink>
                    </PaginationItem>
                  );
                })}
                
                <PaginationItem>
                  <PaginationNext 
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    className={currentPage >= totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"} 
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}
    </div>
  );
}
