
import React, { useState } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ProductForm from "@/components/products/ProductForm";
import ProductsList from "@/components/products/ProductsList";
import { useData } from "@/context/DataContext";

const Products = () => {
  const { products, findProductById } = useData();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const handleEditProduct = (productId: string) => {
    setEditingProductId(productId);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingProductId(null);
  };

  const editingProduct = editingProductId ? findProductById(editingProductId) : undefined;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Produtos</h1>
          <Button
            className="bg-construction-600 hover:bg-construction-700"
            onClick={() => {
              setEditingProductId(null);
              setIsDialogOpen(true);
            }}
          >
            Novo Produto
          </Button>
        </div>

        <Tabs defaultValue="list">
          <TabsList>
            <TabsTrigger value="list">Lista de Produtos</TabsTrigger>
          </TabsList>
          <TabsContent value="list" className="mt-6">
            <ProductsList onEdit={handleEditProduct} />
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? "Editar Produto" : "Novo Produto"}
            </DialogTitle>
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
