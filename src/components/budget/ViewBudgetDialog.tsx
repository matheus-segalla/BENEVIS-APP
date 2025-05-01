import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Budget } from "@/types/budget";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/format";

interface ViewBudgetDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    budget?: Budget;
}

const ViewBudgetDialog: React.FC<ViewBudgetDialogProps> = ({
    isOpen,
    onOpenChange,
    budget,
}) => {
    if (!budget) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Detalhes do Orçamento</DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <strong>Cliente:</strong> {budget.customer_name}
                        </div>
                        <div>
                            <strong>Telefone:</strong> {budget.customer_phone}
                        </div>
                        <div className="md:col-span-2">
                            <strong>Endereço:</strong> {budget.customer_address}
                        </div>
                        <div>
                            <strong>Data:</strong> {format(new Date(budget.order_date), "dd/MM/yyyy")}
                        </div>
                        <div>
                            <strong>Validade:</strong> {format(new Date(budget.validity_date), "dd/MM/yyyy")}
                        </div>
                    </div>

                    {budget.observations && (
                        <div>
                            <strong>Observações:</strong>
                            <p className="text-sm mt-1 whitespace-pre-line">
                                {budget.observations}
                            </p>
                        </div>
                    )}

                    <div className="text-right font-bold text-lg">
                        Total: {formatCurrency(budget.total)}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default ViewBudgetDialog;
