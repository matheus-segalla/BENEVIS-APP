import { useState } from "react";
import { toast } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import { fetchAllPages } from "@/lib/supabasePagination";
import type { Product } from "@/types/models";

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadProducts = async (): Promise<Product[]> => {
    setIsLoading(true);
    try {
      console.log("Iniciando carregamento de produtos do banco de dados...");
      const { data, error } = await fetchAllPages<Product>((from, to) =>
        supabase
          .from('products')
          .select('*')
          .order('name')
          .range(from, to)
      );

      if (error) {
        console.error('Erro ao carregar produtos:', error);
        toast.error('Erro ao carregar produtos');
        return [];
      }

      if (data) {
        console.log(`${data.length} produtos encontrados no banco de dados.`);
        setProducts(data);
        return data;
      }
      return [];
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
      toast.error('Erro ao carregar produtos');
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  const addProduct = async (product: Omit<Product, "id">): Promise<Product | null> => {
    try {
      // Verificar se já existe um produto com o mesmo nome
      const normalizedName = product.name.trim().toUpperCase();
      
      const { data: existingProducts, error: checkError } = await supabase
        .from('products')
        .select('id')
        .ilike('name', normalizedName);
        
      if (checkError) {
        console.error('Error checking existing products:', checkError);
        toast.error('Erro ao verificar produtos existentes');
        return null;
      }
      
      if (existingProducts && existingProducts.length > 0) {
        toast.error('Um produto com este nome já existe');
        return null;
      }
      
      // Se não existir, continuar com a inserção
      const { data, error } = await supabase
        .from('products')
        .insert([product])
        .select()
        .single();

      if (error) {
        console.error('Error adding product:', error);
        toast.error('Erro ao adicionar produto');
        return null;
      }

      if (data) {
        setProducts(prevProducts => [...prevProducts, data]);
        toast.success("Produto adicionado com sucesso!");
        return data;
      }
      return null;
    } catch (error) {
      console.error('Error adding product:', error);
      toast.error('Erro ao adicionar produto');
      return null;
    }
  };

  const updateProduct = async (id: string, updates: Partial<Product>): Promise<Product | null> => {
    try {
      // Fix: Only check name duplicate if the name field is being updated
      if (updates.name) {
        const normalizedName = updates.name.trim().toUpperCase();
        
        const { data: existingProducts, error: checkError } = await supabase
          .from('products')
          .select('id')
          .ilike('name', normalizedName)
          .neq('id', id);
          
        if (checkError) {
          console.error('Error checking existing products:', checkError);
          toast.error('Erro ao verificar produtos existentes');
          return null;
        }
        
        if (existingProducts && existingProducts.length > 0) {
          toast.error('Um produto com este nome já existe');
          return null;
        }
      }
      
      // If there's no name duplication or name isn't being updated, proceed with update
      const { data, error } = await supabase
        .from('products')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Error updating product:', error);
        toast.error('Erro ao atualizar produto');
        return null;
      }

      if (data) {
        setProducts(prevProducts => 
          prevProducts.map(p => p.id === id ? data : p)
        );
        toast.success("Produto atualizado com sucesso!");
        return data;
      }
      return null;
    } catch (error) {
      console.error('Error updating product:', error);
      toast.error('Erro ao atualizar produto');
      return null;
    }
  };

  const deleteProduct = async (id: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting product:', error);
        toast.error('Erro ao excluir produto');
        return false;
      }

      setProducts(prevProducts => prevProducts.filter(p => p.id !== id));
      toast.success("Produto excluído com sucesso!");
      return true;
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error('Erro ao excluir produto');
      return false;
    }
  };

  const findProductById = (id: string) => {
    return products.find(p => p.id === id);
  };

  return {
    products,
    setProducts,
    isLoading,
    addProduct,
    updateProduct,
    deleteProduct,
    findProductById,
    loadProducts
  };
};
