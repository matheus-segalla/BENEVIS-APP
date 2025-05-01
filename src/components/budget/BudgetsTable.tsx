import React from "react";
import type { Budget } from "@/types/budget";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";

interface BudgetsTableProps {
    budgets: Budget[];
    onViewBudget: (budget: Budget) => void;
    onEditBudget: (budget: Budget) => void;
    onDeleteBudget: (budgetId: string) => void;
    isProcessingAction: boolean;
}

const BudgetsTable: React.FC<BudgetsTableProps> = ({
    budgets,
    onViewBudget,
    onEditBudget,
    onDeleteBudget,
    isProcessingAction,
}) => {
    return (
        <div className="overflow-x-auto border rounded-md">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-100">
                    <tr>
                        <th className="px-4 py-2 text-left font-semibold text-black">Cliente</th>
                        <th className="px-4 py-2 text-left font-semibold text-black">Data</th>
                        <th className="px-4 py-2 text-left font-semibold text-black">Validade</th>
                        <th className="px-4 py-2 text-right font-semibold text-black">Total</th>
                        <th className="px-4 py-2 text-center font-semibold text-black">Ações</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {budgets.length === 0 ? (
                        <tr>
                            <td colSpan={5} className="text-center p-4 text-muted-foreground">
                                Nenhum orçamento encontrado
                            </td>
                        </tr>
                    ) : (
                        budgets.map((budget) => (
                            <tr key={budget.id} className="hover:bg-gray-50">
                                <td className="px-4 py-2">{budget.customer_name}</td>
                                <td className="px-4 py-2">
                                    {format(
                                        budget.order_date instanceof Date
                                            ? budget.order_date
                                            : new Date(budget.order_date),
                                        "dd/MM/yyyy"
                                    )}
                                </td>
                                <td className="px-4 py-2">
                                    {format(
                                        budget.validity_date instanceof Date
                                            ? budget.validity_date
                                            : new Date(budget.validity_date),
                                        "dd/MM/yyyy"
                                    )}
                                </td>
                                <td className="px-4 py-2 text-right">{formatCurrency(budget.total)}</td>
                                <td className="px-4 py-2 text-center space-x-2">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => onViewBudget(budget)}
                                    >
                                        Visualizar
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => onEditBudget(budget)}
                                        disabled={isProcessingAction}
                                    >
                                        Editar
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="destructive"
                                        onClick={() => onDeleteBudget(budget.id)}
                                        disabled={isProcessingAction}
                                    >
                                        Excluir
                                    </Button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default BudgetsTable;
