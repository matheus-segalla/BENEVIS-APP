
import { useState } from "react";
import { toast } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Product } from "@/types/models";

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);

  const loadProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('name');

      if (error) {
        console.error('Error loading products:', error);
        toast.error('Erro ao carregar produtos');
        return;
      }

      if (data) {
        setProducts(data);
      }
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Erro ao carregar produtos');
    }
  };

  const addProduct = async (product: Omit<Product, "id">) => {
    try {
      const { data, error } = await supabase
        .from('products')
        .insert([product])
        .select()
        .single();

      if (error) {
        console.error('Error adding product:', error);
        toast.error('Erro ao adicionar produto');
        return;
      }

      if (data) {
        setProducts(prevProducts => [...prevProducts, data]);
        toast.success("Produto adicionado com sucesso!");
        return data;
      }
    } catch (error) {
      console.error('Error adding product:', error);
      toast.error('Erro ao adicionar produto');
    }
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    try {
      const { data, error } = await supabase
        .from('products')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Error updating product:', error);
        toast.error('Erro ao atualizar produto');
        return;
      }

      if (data) {
        setProducts(prevProducts => 
          prevProducts.map(p => p.id === id ? data : p)
        );
        toast.success("Produto atualizado com sucesso!");
        return data;
      }
    } catch (error) {
      console.error('Error updating product:', error);
      toast.error('Erro ao atualizar produto');
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting product:', error);
        toast.error('Erro ao excluir produto');
        return;
      }

      setProducts(prevProducts => prevProducts.filter(p => p.id !== id));
      toast.success("Produto excluído com sucesso!");
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error('Erro ao excluir produto');
    }
  };

  const findProductById = (id: string) => {
    return products.find(p => p.id === id);
  };

  return {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    findProductById,
    loadProducts
  };
};
