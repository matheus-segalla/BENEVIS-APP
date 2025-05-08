
import React from "react";
import { Table, TableBody } from "@/components/ui/table";
import OrcamentosTableHeader from "./OrcamentosTableHeader";
import OrcamentosTableRow from "./OrcamentosTableRow";
import OrcamentosTableEmpty from "./OrcamentosTableEmpty";
import type { Budget } from "@/types/budget";

type BudgetsTableProps = {
    budgets: Budget[];
    onViewBudget: (budget: Budget) => void;
    onEditBudget: (budget: Budget) => void;
    onDeleteBudget: (budgetId: string) => void;
    isProcessingAction: boolean;
    title?: string;
};

export default function BudgetsTable({
    budgets,
    onViewBudget,
    onEditBudget,
    onDeleteBudget,
    isProcessingAction,
    title
}: BudgetsTableProps) {
    return (
        <div className="rounded-xl border-2 overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow">
            {title && (
                <div className="bg-muted/40 px-4 py-2 border-b">
                    <h3 className="text-sm font-semibold">{title}</h3>
                </div>
            )}
            <Table>
                <OrcamentosTableHeader />
                <TableBody>
                    {budgets.length === 0 ? (
                        <OrcamentosTableEmpty />
                    ) : (
                        budgets.map((budget) => (
                            <OrcamentosTableRow
                                key={budget.id}
                                budget={budget}
                                onViewBudget={onViewBudget}
                                onEditBudget={onEditBudget}
                                onDeleteBudget={onDeleteBudget}
                                isProcessingAction={isProcessingAction}
                            />
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
