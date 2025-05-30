
import React from "react";
import StandardPagination from "@/components/shared/StandardPagination";

interface ProductsPaginationProps {
  page: number;
  setPage: (page: number) => void;
  hasNextPage: boolean;
  totalPages?: number;
}

const ProductsPagination: React.FC<ProductsPaginationProps> = ({ 
  page, 
  setPage, 
  hasNextPage,
  totalPages
}) => {
  // Se totalPages não foi fornecido, calcular baseado em hasNextPage
  const calculatedTotalPages = totalPages || (hasNextPage ? page + 1 : page);

  return (
    <StandardPagination
      currentPage={page}
      totalPages={calculatedTotalPages}
      onPageChange={setPage}
    />
  );
};

export default ProductsPagination;
