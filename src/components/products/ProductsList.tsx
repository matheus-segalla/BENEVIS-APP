import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import ProductsSearchFilter from "./ProductsSearchFilter";
import ProductsTable from "./ProductsTable";
import ProductsPagination from "./ProductsPagination";
import DeleteProductDialog from "./DeleteProductDialog";
import { toast } from "sonner";

const pageSize = 7; // 7 products per page

const ProductsList: React.FC<{ 
  onEdit: (id: string) => void,
  refreshTrigger?: number // Add refresh trigger prop
}> = ({ onEdit, refreshTrigger }) => {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [totalCount, setTotalCount] = useState(0);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [productIdToDelete, setProductIdToDelete] = useState<string | null>(null);

  const fetchProducts = async () => {
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    try {
      // Primeiro, conte o total de produtos para a paginação
      let countQuery = supabase
        .from("products")
        .select("id", { count: "exact" });

      if (searchTerm.trim()) {
        countQuery = countQuery.ilike("name", `%${searchTerm}%`);
      }

      if (selectedCategory !== "Todos") {
        countQuery = countQuery.eq("category", selectedCategory);
      }

      const { count, error: countError } = await countQuery;

      if (countError) {
        console.error("Erro ao contar produtos:", countError);
        toast.error("Erro ao contar produtos");
      } else {
        setTotalCount(count || 0);
      }

      // Agora busque os produtos para a página atual
      let query = supabase
        .from("products")
        .select("*")
        .order("name", { ascending: true })
        .range(from, to);

      if (searchTerm.trim()) {
        query = query.ilike("name", `%${searchTerm}%`);
      }

      if (selectedCategory !== "Todos") {
        query = query.eq("category", selectedCategory);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Erro ao buscar produtos:", error);
        toast.error("Erro ao buscar produtos");
      } else {
        setProducts(data || []);
      }
    } catch (error) {
      console.error("Erro inesperado:", error);
      toast.error("Erro ao buscar produtos");
    }
  };

  // Add dependecy to refreshTrigger to force re-fetch when it changes
  useEffect(() => {
    fetchProducts();
  }, [searchTerm, selectedCategory, page, refreshTrigger]);

  const handleDeleteClick = (id: string) => {
    setProductIdToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (productIdToDelete) {
      try {
        const { error } = await supabase.from("products").delete().eq("id", productIdToDelete);
        
        if (error) {
          toast.error("Erro ao excluir produto");
          console.error("Erro ao excluir produto:", error);
        } else {
          toast.success("Produto excluído com sucesso");
          fetchProducts();
        }
      } catch (error) {
        console.error("Erro inesperado:", error);
        toast.error("Erro ao excluir produto");
      } finally {
        setIsDeleteDialogOpen(false);
        setProductIdToDelete(null);
      }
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

      <ProductsTable
        products={products}
        onEdit={onEdit}
        onDelete={handleDeleteClick}
      />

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
