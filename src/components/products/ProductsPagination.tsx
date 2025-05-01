
import React from "react";
import { Button } from "@/components/ui/button";

interface ProductsPaginationProps {
  page: number;
  setPage: (page: number) => void;
  hasNextPage: boolean;
}

const ProductsPagination: React.FC<ProductsPaginationProps> = ({ 
  page, 
  setPage, 
  hasNextPage 
}) => {
  return (
    <div className="flex justify-between items-center">
      <Button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>
        Página Anterior
      </Button>
      <span className="text-muted-foreground">Página {page}</span>
      <Button onClick={() => setPage(page + 1)} disabled={!hasNextPage}>
        Próxima Página
      </Button>
    </div>
  );
};

export default ProductsPagination;
