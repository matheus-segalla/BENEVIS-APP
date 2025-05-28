
import React, { useState, useEffect } from "react";
import ModernLayout from "@/components/ModernLayout";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import ProductForm from "@/components/products/ProductForm";
import ProductsList from "@/components/products/ProductsList";
import { useData } from "@/context/DataContext";
import { Package } from "lucide-react";
import { useProducts } from "@/hooks/query/products";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import ColoredPageHeader from "@/components/shared/ColoredPageHeader";

const Products = () => {
  const { findProductById } = useData();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  
  // This query is only for getting single products for editing
  // The main list of products is handled in ProductsList component
  const { products, isLoading } = useProducts({
    pageSize: 1000, // Get all products when loading for edit
  });

  const handleEditProduct = (productId: string) => {
    setEditingProductId(productId);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingProductId(null);
    // Trigger a refresh when dialog closes after edit/add
    setRefreshTrigger(prev => prev + 1);
  };

  // Get the product to edit from the products loaded via React Query
  const editingProduct = editingProductId 
    ? products.find(p => p.id === editingProductId) 
    : undefined;

  if (isLoading && editingProductId) {
    return (
      <ModernLayout>
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size={36} />
        </div>
      </ModernLayout>
    );
  }

  return (
    <ModernLayout>
      <div className="space-y-6">
        <ColoredPageHeader
          title="Produtos"
          description="Gerencie o catálogo de produtos da sua empresa"
          icon={Package}
          theme="construction"
          onCreateNew={() => {
            setEditingProductId(null);
            setIsDialogOpen(true);
          }}
          createButtonText="Novo Produto"
        />

        <div className="mt-6">
          <ProductsList 
            onEdit={handleEditProduct} 
            refreshTrigger={refreshTrigger}
          />
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? "Editar Produto" : "Novo Produto"}
            </DialogTitle>
            <DialogDescription>
              {editingProduct ? "Modifique os detalhes do produto abaixo." : "Preencha os detalhes do novo produto."}
            </DialogDescription>
          </DialogHeader>
          <ProductForm
            product={editingProduct}
            onSubmitSuccess={handleCloseDialog}
          />
        </DialogContent>
      </Dialog>
    </ModernLayout>
  );
};

export default Products;
