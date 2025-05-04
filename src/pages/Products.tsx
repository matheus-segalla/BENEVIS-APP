
import React, { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import ProductForm from "@/components/products/ProductForm";
import ProductsList from "@/components/products/ProductsList";
import { useData } from "@/context/DataContext";
import { Plus } from "lucide-react";

const Products = () => {
  const { products, findProductById, loadProducts } = useData();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0); // Add refresh trigger state

  // Garantir que a lista de produtos está atualizada
  useEffect(() => {
    loadProducts();
  }, []);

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

  const editingProduct = editingProductId ? findProductById(editingProductId) : undefined;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Produtos</h1>
          <Button
            className="bg-construction-600 hover:bg-construction-700 flex items-center gap-2"
            onClick={() => {
              setEditingProductId(null);
              setIsDialogOpen(true);
            }}
          >
            <Plus size={18} />
            Novo Produto
          </Button>
        </div>

        <div className="mt-6">
          <ProductsList 
            onEdit={handleEditProduct} 
            refreshTrigger={refreshTrigger} // Pass refresh trigger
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
    </Layout>
  );
};

export default Products;
