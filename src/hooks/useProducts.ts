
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
        setProducts([...products, data]);
        toast.success("Produto adicionado com sucesso!");
      }
    } catch (error) {
      console.error('Error adding product:', error);
      toast.error('Erro ao adicionar produto');
    }
  };

  const updateProduct = async (id: string, productUpdate: Partial<Product>) => {
    try {
      // Check if product exists before updating
      const { data: existingProduct, error: checkError } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .maybeSingle();
        
      if (checkError) {
        console.error('Error checking product existence:', checkError);
        toast.error('Erro ao verificar produto');
        return;
      }
      
      if (!existingProduct) {
        console.error('Product not found:', id);
        toast.error('Produto não encontrado');
        return;
      }
      
      // Proceed with update
      const { data, error } = await supabase
        .from('products')
        .update(productUpdate)
        .eq('id', id)
        .select();

      if (error) {
        console.error('Error updating product:', error);
        toast.error('Erro ao atualizar produto');
        return;
      }

      if (data && data.length > 0) {
        setProducts(products.map(p => p.id === id ? data[0] : p));
        toast.success("Produto atualizado com sucesso!");
      } else {
        toast.error('Erro ao atualizar produto: nenhuma alteração feita');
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
        toast.error('Erro ao remover produto');
        return;
      }

      setProducts(products.filter(p => p.id !== id));
      toast.success("Produto removido com sucesso!");
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error('Erro ao remover produto');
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
