
import React from "react";
import { format } from "date-fns";
import { Eye, Pencil, Trash2, Calendar, Receipt as ReceiptIcon } from "lucide-react";
import { Table, TableBody } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import ReceiptsTableHeader from "./ReceiptsTableHeader";
import ReceiptsTableRow from "./ReceiptsTableRow";
import ReceiptsTableEmpty from "./ReceiptsTableEmpty";
import type { Receipt } from "@/types/receipts";
import StandardPagination from "@/components/shared/StandardPagination";

type ReceiptsContentProps = {
  receipts: Receipt[];
  currentPage: number;
  setCurrentPage: (page: number) => void;
  totalPages: number;
  onViewReceipt: (receipt: Receipt) => void;
  onEditReceipt: (receipt: Receipt) => void;
  onDeleteReceipt: (receipt: Receipt) => void;
  isProcessingAction: boolean;
};

const ReceiptsContent = ({
  receipts,
  currentPage,
  setCurrentPage,
  totalPages,
  onViewReceipt,
  onEditReceipt,
  onDeleteReceipt,
  isProcessingAction,
}: ReceiptsContentProps) => {
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {receipts.length === 0 ? (
          <Card className="rounded-2xl border-receipt-100">
            <CardContent className="py-10 text-center text-muted-foreground flex flex-col items-center gap-2">
              <ReceiptIcon className="h-8 w-8 text-receipt-300" />
              <p className="text-sm">Nenhum recibo encontrado.</p>
            </CardContent>
          </Card>
        ) : (
          receipts.map((receipt) => {
            const receiptDate = receipt.created_at ? new Date(receipt.created_at) : null;
            return (
              <Card
                key={receipt.id}
                onClick={() => onViewReceipt(receipt)}
                className="rounded-2xl border-receipt-100 bg-white shadow-xs active:scale-[0.99] transition-transform cursor-pointer"
              >
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-[15px] text-gray-900 truncate">
                        {receipt.client_name || "Cliente não informado"}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground mt-0.5">
                        {receiptDate && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {format(receiptDate, "dd/MM/yyyy")}
                          </span>
                        )}
                        {receipt.seller && (
                          <span className="capitalize">Vend.: {receipt.seller}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <div>
                      <span className="text-[11px] text-muted-foreground block">Total</span>
                      <span className="text-base font-bold text-receipt-700 tabular-nums">
                        {formatCurrency(receipt.total || 0)}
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
                        aria-label="Visualizar recibo"
                        disabled={isProcessingAction}
                        onClick={() => onViewReceipt(receipt)}
                        className="h-10 w-10 border-receipt-200 text-receipt-700"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Editar recibo"
                        disabled={isProcessingAction}
                        onClick={() => onEditReceipt(receipt)}
                        className="h-10 w-10 border-receipt-200 text-receipt-700"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Excluir recibo"
                        disabled={isProcessingAction}
                        onClick={() => onDeleteReceipt(receipt)}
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
      <div className="hidden md:block rounded-xl border border-receipt-100 overflow-hidden bg-white shadow-sm">
        <Table>
          <ReceiptsTableHeader />
          <TableBody>
            {receipts.length === 0 ? (
              <ReceiptsTableEmpty />
            ) : (
              receipts.map((receipt) => (
                <ReceiptsTableRow
                  key={receipt.id}
                  receipt={receipt}
                  onViewReceipt={onViewReceipt}
                  onEditReceipt={onEditReceipt}
                  onDeleteReceipt={onDeleteReceipt}
                  isProcessingAction={isProcessingAction}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination controls */}
      <StandardPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default ReceiptsContent;
