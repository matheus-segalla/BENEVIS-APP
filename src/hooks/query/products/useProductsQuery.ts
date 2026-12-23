
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PRODUCTS_QUERY_KEY, type ProductsQueryOptions } from "./types";
import type { Product } from "@/types/models";

/**
 * Hook for fetching products with filtering, pagination, and search
 */
export const useProductsQuery = (options: ProductsQueryOptions = {}) => {
  const { page = 1, pageSize = 7, search = "", category = "Todos" } = options;

  // Query function for fetching products with pagination, search, and filtering in a SINGLE request
  const fetchProducts = async () => {
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = supabase
      .from("products")
      .select("*", { count: "exact" })
      .order("name", { ascending: true })
      .range(from, to);

    if (search.trim()) {
      query = query.ilike("name", `%${search.trim()}%`);
    }

    if (category !== "Todos") {
      query = query.eq("category", category);
    }

    const { data, count, error } = await query;

    if (error) {
      console.error("Error fetching products:", error);
      throw error;
    }

    return { data: data || [], count: count || 0 };
  };

  const productsQuery = useQuery({
    queryKey: [PRODUCTS_QUERY_KEY, page, pageSize, search, category],
    queryFn: fetchProducts,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    products: productsQuery.data?.data || [],
    totalCount: productsQuery.data?.count || 0,
    isLoading: productsQuery.isLoading,
    isError: productsQuery.isError,
    error: productsQuery.error,
    refetch: productsQuery.refetch,
  };
};
