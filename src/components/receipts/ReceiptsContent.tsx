
import React from "react";
import { Table, TableBody } from "@/components/ui/table";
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
  isProcessingAction
}: ReceiptsContentProps) => {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border-2 border-receipt-100 overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow">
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
