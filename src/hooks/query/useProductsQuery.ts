
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Product } from "@/types/models";

export const PRODUCTS_QUERY_KEY = "products";

type ProductsQueryOptions = {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
};

// Define as categorias permitidas para produtos
export type ProductCategory = 
  | "Geral"
  | "Materiais de Construção"
  | "Ferramentas"
  | "Elétrico"
  | "Hidráulico"
  | "Acabamento"
  | "Jardim"
  | "Pintura";

// Tipo para novos produtos (sem ID)
export type NewProduct = {
  name: string;
  unit: string;
  price: number;
  category: ProductCategory;
  image_url: string | null;
};

export const useProductsQuery = (options: ProductsQueryOptions = {}) => {
  const queryClient = useQueryClient();
  const { page = 1, pageSize = 7, search = "", category = "Todos" } = options;

  // Query function for fetching products with pagination, search, and filtering
  const fetchProducts = async () => {
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    console.log("Fetching products with options:", options);

    let query = supabase
      .from("products")
      .select("*", { count: "exact" });

    if (search.trim()) {
      query = query.ilike("name", `%${search}%`);
    }

    if (category !== "Todos") {
      query = query.eq("category", category);
    }

    // Get total count first
    const { count, error: countError } = await query;

    if (countError) {
      console.error("Error counting products:", countError);
      throw countError;
    }

    // Then fetch paginated data
    query = supabase
      .from("products")
      .select("*")
      .order("name", { ascending: true })
      .range(from, to);

    if (search.trim()) {
      query = query.ilike("name", `%${search}%`);
    }

    if (category !== "Todos") {
      query = query.eq("category", category);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching products:", error);
      throw error;
    }

    return { data, count: count || 0 };
  };

  const productsQuery = useQuery({
    queryKey: [PRODUCTS_QUERY_KEY, page, pageSize, search, category],
    queryFn: fetchProducts,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Add product mutation
  const addProductMutation = useMutation({
    mutationFn: async (product: NewProduct) => {
      // Verify unique name first
      const normalizedName = product.name.trim().toUpperCase();
      
      const { data: existingProducts, error: checkError } = await supabase
        .from('products')
        .select('id')
        .ilike('name', normalizedName);
        
      if (checkError) {
        throw checkError;
      }
      
      if (existingProducts && existingProducts.length > 0) {
        throw new Error('Um produto com este nome já existe');
      }
      
      const { data, error } = await supabase
        .from('products')
        .insert([product])
        .select()
        .single();

      if (error) {
        throw error;
      }

      return data;
    },
    onSuccess: () => {
      toast.success("Produto adicionado com sucesso!");
      queryClient.invalidateQueries({ queryKey: [PRODUCTS_QUERY_KEY] });
    },
    onError: (error) => {
      toast.error(`Erro ao adicionar produto: ${error.message}`);
    }
  });

  // Update product mutation
  const updateProductMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string, updates: NewProduct }) => {
      // Check for duplicate name if name is being updated
      if (updates.name) {
        const normalizedName = updates.name.trim().toUpperCase();
        
        const { data: existingProducts, error: checkError } = await supabase
          .from('products')
          .select('id')
          .ilike('name', normalizedName)
          .neq('id', id);
          
        if (checkError) {
          throw checkError;
        }
        
        if (existingProducts && existingProducts.length > 0) {
          throw new Error('Um produto com este nome já existe');
        }
      }
      
      const { data, error } = await supabase
        .from('products')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        throw error;
      }

      return data;
    },
    onSuccess: () => {
      toast.success("Produto atualizado com sucesso!");
      queryClient.invalidateQueries({ queryKey: [PRODUCTS_QUERY_KEY] });
    },
    onError: (error) => {
      toast.error(`Erro ao atualizar produto: ${error.message}`);
    }
  });

  // Delete product mutation
  const deleteProductMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) {
        throw error;
      }

      return id;
    },
    onSuccess: () => {
      toast.success("Produto excluído com sucesso!");
      queryClient.invalidateQueries({ queryKey: [PRODUCTS_QUERY_KEY] });
    },
    onError: (error) => {
      toast.error(`Erro ao excluir produto: ${error.message}`);
    }
  });

  return {
    products: productsQuery.data?.data || [],
    totalCount: productsQuery.data?.count || 0,
    isLoading: productsQuery.isLoading,
    isError: productsQuery.isError,
    error: productsQuery.error,
    addProduct: addProductMutation.mutate,
    updateProduct: updateProductMutation.mutate,
    deleteProduct: deleteProductMutation.mutate,
    refetch: productsQuery.refetch,
  };
};
