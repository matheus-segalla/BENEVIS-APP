
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { PRODUCT_CATEGORIES } from "@/components/products/ProductCategoryField";

const formSchema = z.object({
  name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  unit: z.string().min(1, "Selecione uma unidade de medida"),
  category: z.enum(PRODUCT_CATEGORIES, {
    errorMap: () => ({ message: "Selecione uma categoria" })
  }),
  price: z.coerce.number().positive("Preço deve ser positivo"),
  image_url: z.string().nullable(),
});

export type ProductFormData = z.infer<typeof formSchema>;

export const useProductFormValidation = (products: any[]) => {
  const [typedName, setTypedName] = useState("");
  const [nameExists, setNameExists] = useState(false);
  const [suggestedProducts, setSuggestedProducts] = useState([]);

  const form = useForm<ProductFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      unit: "un",
      category: "Geral" as typeof PRODUCT_CATEGORIES[number],
      price: 0,
      image_url: null,
    },
  });

  const checkNameExists = (name: string) => {
    if (!name.trim()) {
      setNameExists(false);
      setSuggestedProducts([]);
      return false;
    }

    const normalizedName = name.trim().toUpperCase();
    
    const similar = products.filter(p => 
      p.name.toUpperCase().includes(normalizedName)
    ).slice(0, 3);
    
    setSuggestedProducts(similar);
    
    const exists = products.some(p => 
      p.name.toUpperCase() === normalizedName
    );
    
    setNameExists(exists);
    return exists;
  };

  const handleNameChange = (value: string) => {
    setTypedName(value);
    form.setValue("name", value);
    checkNameExists(value);
  };

  const resetForm = () => {
    form.reset();
    setTypedName("");
    setNameExists(false);
    setSuggestedProducts([]);
  };

  return {
    form,
    typedName,
    nameExists,
    suggestedProducts,
    handleNameChange,
    checkNameExists,
    resetForm
  };
};
