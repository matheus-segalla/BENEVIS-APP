
import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { supabase } from "@/integrations/supabase/client";
import { PRODUCT_CATEGORIES } from "@/components/products/ProductCategoryField";
import ProductNameInput from "@/components/products/ProductNameInput";
import ProductImageField from "@/components/products/ProductImageField";
import ProductUnitField from "@/components/products/ProductUnitField";
import ProductCategoryField from "@/components/products/ProductCategoryField";
import ProductPriceField from "@/components/products/ProductPriceField";

type NewProductDialogProps = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  onCreateProduct: (product: any) => void;
  products: any[];
};

export default function NewProductDialog({
  isOpen,
  setIsOpen,
  onCreateProduct,
  products
}: NewProductDialogProps) {
  const [typedName, setTypedName] = useState("");
  const [nameExists, setNameExists] = useState(false);
  const [suggestedProducts, setSuggestedProducts] = useState([]);

  // Schema for product validation
  const formSchema = z.object({
    name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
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
    
    // Find products with similar names for suggestions
    const similar = products.filter(p => 
      p.name.toUpperCase().includes(normalizedName)
    ).slice(0, 3);
    
    setSuggestedProducts(similar);
    
    // Check exact match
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

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (checkNameExists(values.name)) {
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
    
    onCreateProduct(productData);
    form.reset();
    setTypedName("");
    setNameExists(false);
    setSuggestedProducts([]);
  };

  // Handle dialog content click to prevent it from bubbling up
  const handleDialogContentClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <Dialog 
      open={isOpen} 
      onOpenChange={(open) => {
        // Só permite fechar se não estiver aberto, evita loops
        if (!open) setIsOpen(false);
      }}
      modal={true}
    >
      <DialogContent className="max-w-md" onClick={handleDialogContentClick}>
        <DialogHeader>
          <DialogTitle>Cadastrar Novo Produto</DialogTitle>
          <DialogDescription>
            Preencha as informações do produto abaixo.
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <ProductImageField
              value={form.watch("image_url")}
              onChange={(url) => form.setValue("image_url", url)}
              fieldProps={form.register("image_url")}
            />
            
            <ProductNameInput
              value={typedName}
              onChange={handleNameChange}
              nameExists={nameExists}
              suggestedProducts={suggestedProducts}
              fieldProps={form.register("name")}
            />
            
            <ProductUnitField
              value={form.watch("unit")}
              onChange={(value) => form.setValue("unit", value)}
              fieldProps={form.register("unit")}
            />
            
            <ProductCategoryField
              value={form.watch("category")}
              onChange={(value) => form.setValue("category", value)}
              fieldProps={form.register("category")}
            />
            
            <ProductPriceField
              value={form.watch("price")}
              onChange={(value) => form.setValue("price", value)}
              fieldProps={form.register("price")}
            />

            <Button 
              type="submit" 
              className="bg-construction-600 hover:bg-construction-700"
              disabled={nameExists}
              onClick={(e) => {
                e.stopPropagation(); // Prevent click from bubbling up
              }}
            >
              Adicionar Produto
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
