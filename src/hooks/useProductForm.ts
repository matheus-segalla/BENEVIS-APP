
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { supabase } from "@/integrations/supabase/client";
import type { Product } from "@/types/models";
import { useProductsQuery, ProductCategory } from "./query/useProductsQuery";

// Define o schema com as categorias permitidas
const formSchema = z.object({
  name: z.string().nonempty("O nome é obrigatório"),
  unit: z.string().nonempty("A unidade é obrigatória"),
  price: z.coerce.number().min(0, "O preço deve ser maior ou igual a zero"),
  category: z.enum([
    "Geral",
    "Materiais de Construção",
    "Ferramentas",
    "Elétrico",
    "Hidráulico",
    "Acabamento",
    "Jardim",
    "Pintura"
  ]),
  image_url: z.string().nullable(),
});

// Define o tipo derivado do schema Zod
type ProductFormValues = z.infer<typeof formSchema>;

export const useProductForm = (product?: Product, onSubmitSuccess?: () => void) => {
  const [typedName, setTypedName] = useState(product?.name || "");
  const [nameExists, setNameExists] = useState(false);
  const [suggestedProducts, setSuggestedProducts] = useState<Product[]>([]);
  
  // Get React Query mutations
  const { addProduct, updateProduct, products } = useProductsQuery({
    pageSize: 1000 // Load all for name validation and suggestions
  });

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: product?.name || "",
      unit: product?.unit || "un",
      price: product?.price || 0,
      category: (product?.category as ProductFormValues["category"]) || "Geral",
      image_url: product?.image_url || null,
    },
  });

  useEffect(() => {
    if (product) {
      setTypedName(product.name);
      form.reset({
        name: product.name,
        unit: product.unit,
        price: product.price,
        category: product.category as ProductFormValues["category"],
        image_url: product.image_url,
      });
    }
  }, [product, form]);

  // Check for existing product names
  const checkNameExists = (name: string) => {
    if (!name.trim()) {
      setNameExists(false);
      setSuggestedProducts([]);
      return;
    }

    const normalizedName = name.trim().toUpperCase();
    
    // Find products with similar names for suggestions
    const similar = products
      .filter(p => p.name.toUpperCase().includes(normalizedName))
      .filter(p => !product || p.id !== product.id)
      .slice(0, 3);
    
    setSuggestedProducts(similar);
    
    // Check exact match
    const exists = products.some(p => 
      p.name.toUpperCase() === normalizedName && 
      (!product || p.id !== product.id)
    );
    
    setNameExists(exists);
    return exists;
  };

  const handleNameChange = (value: string) => {
    setTypedName(value);
    form.setValue("name", value);
    checkNameExists(value);
  };

  const onSubmit = async (values: ProductFormValues) => {
    if (checkNameExists(values.name)) {
      return;
    }
    
    if (product) {
      // Update existing product
      updateProduct({
        id: product.id,
        updates: values as Required<typeof values>
      }, {
        onSuccess: () => {
          if (onSubmitSuccess) onSubmitSuccess();
        }
      });
    } else {
      // Add new product
      addProduct(values as Required<typeof values>, {
        onSuccess: () => {
          if (onSubmitSuccess) onSubmitSuccess();
        }
      });
    }
  };

  return {
    form,
    typedName,
    nameExists,
    suggestedProducts,
    handleNameChange,
    onSubmit
  };
};
