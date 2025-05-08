
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import { PRODUCTS_QUERY_KEY, type NewProduct } from "./types";

/**
 * Hook providing mutations for adding, updating and deleting products
 */
export const useProductMutations = () => {
  const queryClient = useQueryClient();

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
    addProduct: addProductMutation.mutate,
    updateProduct: updateProductMutation.mutate,
    deleteProduct: deleteProductMutation.mutate
  };
};
