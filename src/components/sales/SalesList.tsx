import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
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
import { useSalesList } from "@/hooks/sales/useSalesList";
import { formatCurrency } from "@/lib/format";

interface SalesListProps {
  refreshTrigger?: number;
  showValues?: boolean;
}

export function SalesList({ refreshTrigger = 0, showValues = true }: SalesListProps) {
  const {
    sales,
    filteredSales,
    paginatedSales,
    loading,
    activePeriod,
    selectedDate,
    setSelectedDate,
    currentPage,
    setCurrentPage,
    totalPages,
    handlePeriodChange,
    handleDelete,
  } = useSalesList(refreshTrigger);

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
                        formatCurrency(sale.amount)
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

          {totalPages > 1 && (
            <Pagination className="mt-4">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                    className={currentPage <= 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>

                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum = i + 1;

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
                    onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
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
