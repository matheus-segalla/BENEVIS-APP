
import React from "react";
import { format } from "date-fns";
import { Eye, Pencil, Trash2, Calendar, ClipboardList } from "lucide-react";
import BudgetsTable from "@/components/budget/BudgetsTable";
import StandardPagination from "@/components/shared/StandardPagination";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import type { Budget } from "@/types/budget";

type OrcamentosContentProps = {
  budgets: Budget[];
  currentPage: number;
  setCurrentPage: (page: number) => void;
  totalPages: number;
  onViewBudget: (budget: Budget) => void;
  onEditBudget: (budget: Budget) => void;
  onDeleteBudget: (budgetId: string) => void;
  isProcessingAction: boolean;
};

const OrcamentosContent = ({
  budgets,
  currentPage,
  setCurrentPage,
  totalPages,
  onViewBudget,
  onEditBudget,
  onDeleteBudget,
  isProcessingAction,
}: OrcamentosContentProps) => {
  const now = new Date();

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {budgets.length === 0 ? (
          <Card className="rounded-2xl border-budget-100">
            <CardContent className="py-10 text-center text-muted-foreground flex flex-col items-center gap-2">
              <ClipboardList className="h-8 w-8 text-budget-300" />
              <p className="text-sm">Nenhum orçamento encontrado.</p>
            </CardContent>
          </Card>
        ) : (
          budgets.map((budget) => {
            const validUntil = budget.validity_date ? new Date(budget.validity_date) : null;
            const isExpired = validUntil ? validUntil < now : false;
            const createdDate = budget.created_at ? new Date(budget.created_at) : null;

            return (
              <Card
                key={budget.id}
                onClick={() => onViewBudget(budget)}
                className="rounded-2xl border-budget-100 bg-white shadow-xs active:scale-[0.99] transition-transform cursor-pointer"
              >
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-[15px] text-gray-900 truncate">
                        {budget.customer_name || "Cliente não informado"}
                      </h3>
                      {createdDate && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <Calendar className="h-3.5 w-3.5" />
                          {format(createdDate, "dd/MM/yyyy")}
                        </p>
                      )}
                    </div>
                    {validUntil && (
                      <Badge
                        variant={isExpired ? "destructive" : "secondary"}
                        className={
                          isExpired
                            ? "text-[11px] whitespace-nowrap"
                            : "text-[11px] whitespace-nowrap bg-budget-50 text-budget-700 hover:bg-budget-50"
                        }
                      >
                        {isExpired
                          ? "Vencido"
                          : `Válido até ${format(validUntil, "dd/MM")}`}
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <div>
                      <span className="text-[11px] text-muted-foreground block">Total</span>
                      <span className="text-base font-bold text-budget-700 tabular-nums">
                        {formatCurrency(budget.total || 0)}
                      </span>
                    </div>

                    <div
                      className="flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Visualizar orçamento"
                        disabled={isProcessingAction}
                        onClick={() => onViewBudget(budget)}
                        className="h-10 w-10 border-budget-200 text-budget-700"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Editar orçamento"
                        disabled={isProcessingAction}
                        onClick={() => onEditBudget(budget)}
                        className="h-10 w-10 border-budget-200 text-budget-700"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Excluir orçamento"
                        disabled={isProcessingAction}
                        onClick={() => onDeleteBudget(budget.id)}
                        className="h-10 w-10 border-red-200 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block">
        <BudgetsTable
          budgets={budgets}
          onViewBudget={onViewBudget}
          onEditBudget={onEditBudget}
          onDeleteBudget={onDeleteBudget}
          isProcessingAction={isProcessingAction}
          title="Orçamentos Ativos"
        />
      </div>

      <StandardPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default OrcamentosContent;
