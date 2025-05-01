
import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import ProductsSearchFilter from "./ProductsSearchFilter";
import ProductsTable from "./ProductsTable";
import ProductsPagination from "./ProductsPagination";
import DeleteProductDialog from "./DeleteProductDialog";

const pageSize = 7; // 7 products per page

const ProductsList: React.FC<{ onEdit: (id: string) => void }> = ({ onEdit }) => {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todos");

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [productIdToDelete, setProductIdToDelete] = useState<string | null>(null);

  const fetchProducts = async () => {
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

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
    } else {
      setProducts(data || []);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [searchTerm, selectedCategory, page]);

  const handleDeleteClick = (id: string) => {
    setProductIdToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (productIdToDelete) {
      await supabase.from("products").delete().eq("id", productIdToDelete);
      setIsDeleteDialogOpen(false);
      setProductIdToDelete(null);
      fetchProducts();
    }
  };

  const resetPage = () => setPage(1);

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
        hasNextPage={products.length === pageSize}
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
