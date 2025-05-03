
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { useData } from "@/context/DataContext";
import type { Product } from "@/types/models";
import { PRODUCT_CATEGORIES } from "@/components/products/ProductCategoryField";
import { useProductNameValidation } from "./useProductNameValidation";

export const useProductForm = (product?: Product, onSubmitSuccess?: () => void) => {
  const { products, addProduct, updateProduct } = useData();
  const [typedName, setTypedName] = useState(product?.name || "");
  
  const { nameExists, suggestedProducts, checkNameExists } = useProductNameValidation(
    typedName,
    products,
    product?.id
  );

  // Schema de validação com verificação de nome duplicado
  const formSchema = z.object({
    name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres").refine(
      // Esta função executa durante a validação
      (name) => {
        if (product) {
          // Se estamos editando, permitir se o nome for o mesmo
          return !nameExists || name === product.name;
        } else {
          // Se estamos criando novo, não pode existir
          return !nameExists;
        }
      },
      { message: "Um produto com este nome já existe" }
    ),
    unit: z.string().min(1, "Selecione uma unidade de medida"),
    category: z.enum(PRODUCT_CATEGORIES, {
      errorMap: () => ({ message: "Selecione uma categoria" })
    }),
    price: z.coerce.number().positive("Preço deve ser positivo"),
    image_url: z.string().nullable(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: product?.name || "",
      unit: product?.unit || "unidade",
      category: (product?.category as typeof PRODUCT_CATEGORIES[number]) || "Geral",
      price: product?.price || 0,
      image_url: product?.image_url || null,
    },
  });

  const handleNameChange = (value: string) => {
    setTypedName(value);
    form.setValue("name", value);
    checkNameExists(value);
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      // Verificar novamente antes de submeter
      if (checkNameExists(values.name) === false) {
        toast.error("Um produto com este nome já existe");
        return;
      }

      // Ensure name is uppercase when submitting
      const productData = {
        name: values.name.toUpperCase(),
        unit: values.unit,
        category: values.category,
        price: values.price,
        image_url: values.image_url,
      };
      
      let result: Product | null = null;
      
      if (product) {
        result = await updateProduct(product.id, productData);
      } else {
        result = await addProduct(productData);
      }
      
      if (result) {
        if (product) {
          form.reset(values);
        } else {
          form.reset();
          setTypedName("");
        }
        onSubmitSuccess?.();
      }
    } catch (error) {
      console.error("Form submission error:", error);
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
