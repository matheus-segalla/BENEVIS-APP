
import React from "react";
import BudgetsTable from "@/components/budget/BudgetsTable";
import type { Budget } from "@/types/budget";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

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
  isProcessingAction
}: OrcamentosContentProps) => {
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
      <BudgetsTable 
        budgets={budgets}
        onViewBudget={onViewBudget}
        onEditBudget={onEditBudget}
        onDeleteBudget={onDeleteBudget}
        isProcessingAction={isProcessingAction}
        title="Orçamentos Ativos"
      />
      
      {/* Controles de paginação quando houver mais de uma página */}
      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious 
                onClick={handlePreviousPage}
                className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"} 
              />
            </PaginationItem>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <PaginationItem key={page}>
                <PaginationLink
                  onClick={() => setCurrentPage(page)}
                  isActive={currentPage === page}
                  className="cursor-pointer"
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            ))}
            
            <PaginationItem>
              <PaginationNext 
                onClick={handleNextPage}
                className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"} 
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
};

export default OrcamentosContent;
