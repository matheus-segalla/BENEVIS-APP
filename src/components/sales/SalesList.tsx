import { useState } from "react";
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
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import SalesHistoryToggle from "@/components/sales/SalesHistoryToggle";
import { DateSelector } from "@/components/shared/DateSelector";
import StandardPagination from "@/components/shared/StandardPagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSalesList } from "@/hooks/sales/useSalesList";
import { formatCurrency } from "@/lib/format";

interface SalesListProps {
  refreshTrigger?: number;
  showValues?: boolean;
}

export function SalesList({ refreshTrigger = 0, showValues = true }: SalesListProps) {
  const [saleToDelete, setSaleToDelete] = useState<string | null>(null);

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
    return (
      <div className="space-y-3 py-2">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-14 rounded-xl bg-gray-100 animate-pulse" />
        ))}
      </div>
    );
  }

  if (sales.length === 0) {
    return <p className="text-sm text-muted-foreground py-4">Nenhuma venda registrada.</p>;
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center gap-3 mb-4 sm:mb-6">
        <SalesHistoryToggle
          activePeriod={activePeriod}
          onPeriodChange={handlePeriodChange}
        />

        <DateSelector
          date={selectedDate}
          onDateChange={setSelectedDate}
          label="Filtrar por data específica"
          className="w-full md:w-auto md:ml-auto"
        />
      </div>

      {filteredSales.length === 0 ? (
        <p className="text-sm text-muted-foreground py-4">Nenhuma venda encontrada no período selecionado.</p>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="md:hidden space-y-2.5 mt-3">
            {paginatedSales.map((sale) => (
              <div
                key={sale.id}
                className="rounded-xl border border-sales-100 bg-white p-3.5 flex items-center justify-between gap-3 shadow-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-base text-sales-700 tabular-nums">
                    {showValues ? (
                      formatCurrency(sale.amount)
                    ) : (
                      <span className="select-none text-muted-foreground">R$ •••••</span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2">
                    <span className="capitalize font-medium text-gray-700">{sale.seller}</span>
                    <span>•</span>
                    <span className="tabular-nums">
                      {format(new Date(sale.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                    </span>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Excluir venda"
                  onClick={() => setSaleToDelete(sale.id)}
                  className="h-10 w-10 border-red-200 text-red-600 hover:bg-red-50 shrink-0"
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block rounded-xl border border-sales-100 overflow-hidden mt-4">
            <Table>
              <TableHeader>
                <TableRow className="bg-sales-50/70">
                  <TableHead className="font-semibold text-sales-900">Data/Hora</TableHead>
                  <TableHead className="font-semibold text-sales-900">Vendedor</TableHead>
                  <TableHead className="font-semibold text-sales-900">Valor</TableHead>
                  <TableHead className="font-semibold text-sales-900 text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedSales.map((sale) => (
                  <TableRow key={sale.id} className="hover:bg-muted/50 group">
                    <TableCell className="tabular-nums">
                      {format(new Date(sale.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                    </TableCell>
                    <TableCell className="capitalize">{sale.seller}</TableCell>
                    <TableCell className="font-semibold tabular-nums">
                      {showValues ? (
                        formatCurrency(sale.amount)
                      ) : (
                        <span className="select-none text-muted-foreground">R$ •••••</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => setSaleToDelete(sale.id)}
                      >
                        <Trash2 size={14} className="mr-1" />
                        Excluir
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <StandardPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            className="mt-4"
          />
        </>
      )}

      {/* Single shared confirmation dialog */}
      <AlertDialog
        open={!!saleToDelete}
        onOpenChange={(open) => {
          if (!open) setSaleToDelete(null);
        }}
      >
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
              onClick={() => {
                if (saleToDelete) {
                  handleDelete(saleToDelete);
                  setSaleToDelete(null);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
