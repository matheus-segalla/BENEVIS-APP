
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import ModernLayout from "@/components/ModernLayout";
import ProductForm from "@/components/products/ProductForm";
import ProductsList from "@/components/products/ProductsList";
import { useData } from "@/context/DataContext";
import { supabase } from "@/integrations/supabase/client";
import { Package } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import ColoredPageHeader from "@/components/shared/ColoredPageHeader";
import ThemedDialog from "@/components/ui/themed-dialog";
import type { Product } from "@/types/models";

const Products = () => {
  const { findProductById } = useData();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const cachedEditingProduct = editingProductId
    ? findProductById(editingProductId)
    : undefined;

  // Busca somente 1 produto por ID quando necessário (elimina overfetch de pageSize: 1000)
  const { data: fetchedEditingProduct, isLoading } = useQuery<Product | null>({
    queryKey: ["product-by-id", editingProductId],
    queryFn: async () => {
      if (!editingProductId) return null;
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", editingProductId)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: Boolean(editingProductId && !cachedEditingProduct),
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

  const editingProduct = cachedEditingProduct || fetchedEditingProduct || undefined;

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

      <ThemedDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen}
        theme="construction"
        title={editingProduct ? "Editar Produto" : "Novo Produto"}
        description={editingProduct ? "Modifique os detalhes do produto abaixo." : "Preencha os detalhes do novo produto."}
        icon={Package}
      >
        <ProductForm
          product={editingProduct}
          onSubmitSuccess={handleCloseDialog}
        />
      </ThemedDialog>
    </ModernLayout>
  );
};

export default Products;
