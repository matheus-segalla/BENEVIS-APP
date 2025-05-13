
import React from "react";
import { Table, TableBody } from "@/components/ui/table";
import ReceiptsTableHeader from "./ReceiptsTableHeader";
import ReceiptsTableRow from "./ReceiptsTableRow";
import ReceiptsTableEmpty from "./ReceiptsTableEmpty";
import type { Receipt } from "@/types/receipts";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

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
  // Handle previous page click
  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // Handle next page click
  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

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
      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious 
                onClick={handlePreviousPage}
                className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer text-receipt-600 hover:text-receipt-700"} 
              />
            </PaginationItem>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <PaginationItem key={page}>
                <PaginationLink
                  onClick={() => setCurrentPage(page)}
                  isActive={currentPage === page}
                  className={currentPage === page ? "bg-receipt-600 hover:bg-receipt-700" : "cursor-pointer text-receipt-600 hover:text-receipt-700"}
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            ))}
            
            <PaginationItem>
              <PaginationNext 
                onClick={handleNextPage}
                className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer text-receipt-600 hover:text-receipt-700"} 
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
};

export default ReceiptsContent;
