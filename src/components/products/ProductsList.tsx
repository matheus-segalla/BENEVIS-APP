
import React, { useState, useEffect } from "react";
import { useProductsQuery } from "@/hooks/query/useProductsQuery";
import ProductsSearchFilter from "./ProductsSearchFilter";
import ProductsTable from "./ProductsTable";
import ProductsPagination from "./ProductsPagination";
import DeleteProductDialog from "./DeleteProductDialog";
import { Skeleton } from "@/components/ui/skeleton";

const pageSize = 7; // 7 products per page

const ProductsList: React.FC<{ 
  onEdit: (id: string) => void,
  refreshTrigger?: number
}> = ({ onEdit, refreshTrigger }) => {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todos");

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [productIdToDelete, setProductIdToDelete] = useState<string | null>(null);

  // Use React Query hook
  const {
    products,
    totalCount,
    isLoading,
    deleteProduct,
    refetch
  } = useProductsQuery({
    page,
    pageSize,
    search: searchTerm,
    category: selectedCategory
  });

  // Re-fetch when refresh trigger changes
  useEffect(() => {
    if (refreshTrigger) {
      refetch();
    }
  }, [refreshTrigger, refetch]);

  const handleDeleteClick = (id: string) => {
    setProductIdToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (productIdToDelete) {
      deleteProduct(productIdToDelete);
      setIsDeleteDialogOpen(false);
      setProductIdToDelete(null);
    }
  };

  const resetPage = () => setPage(1);
  
  const hasNextPage = (page * pageSize) < totalCount;

  return (
    <div className="space-y-4">
      <ProductsSearchFilter
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        resetPage={resetPage}
      />

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : (
        <ProductsTable
          products={products}
          onEdit={onEdit}
          onDelete={handleDeleteClick}
        />
      )}

      <ProductsPagination
        page={page}
        setPage={setPage}
        hasNextPage={hasNextPage}
      />

      <DeleteProductDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default ProductsList;
