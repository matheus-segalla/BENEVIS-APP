
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { PRODUCT_CATEGORIES } from "@/components/products/ProductCategoryField";
import ProductNameInput from "@/components/products/ProductNameInput";
import ProductImageField from "@/components/products/ProductImageField";
import ProductUnitField from "@/components/products/ProductUnitField";
import ProductCategoryField from "@/components/products/ProductCategoryField";
import ProductPriceField from "@/components/products/ProductPriceField";
import { useIsMobile } from "@/hooks/use-mobile";

type NewProductMobileFormProps = {
  onCreateProduct: (product: any) => void;
  products: any[];
  onClose: () => void;
};

const NewProductMobileForm: React.FC<NewProductMobileFormProps> = ({
  onCreateProduct,
  products,
  onClose
}) => {
  const [typedName, setTypedName] = useState("");
  const [nameExists, setNameExists] = useState(false);
  const [suggestedProducts, setSuggestedProducts] = useState([]);
  const isMobile = useIsMobile();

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

  const onSubmit = async (values: z.infer<typeof formSchema>, e?: React.BaseSyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    if (checkNameExists(values.name)) {
      return;
    }

    const productData = {
      name: values.name.toUpperCase(),
      unit: values.unit,
      category: values.category,
      price: values.price,
      image_url: values.image_url,
    };
    
    try {
      await onCreateProduct(productData);
      onClose();
      
      form.reset();
      setTypedName("");
      setNameExists(false);
      setSuggestedProducts([]);
    } catch (error) {
      console.error("Error creating product:", error);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Scrollable form content */}
      <div className="flex-1 overflow-y-auto">
        <Form {...form}>
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              form.handleSubmit((values) => onSubmit(values, e))(e);
            }} 
            className={`space-y-3 ${isMobile ? 'p-4' : 'p-6'}`}
          >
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

            {/* Mobile: Add bottom padding for the fixed button */}
            {isMobile && <div className="h-24" />}
          </form>
        </Form>
      </div>

      {/* Fixed submit button for mobile */}
      {isMobile && (
        <div className="border-t bg-white p-4 flex-shrink-0">
          <Button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              form.handleSubmit((values) => onSubmit(values, e))(e);
            }}
            className="w-full bg-construction-600 hover:bg-construction-700"
            disabled={nameExists}
            size="lg"
          >
            Adicionar Produto
          </Button>
        </div>
      )}

      {/* Desktop: Regular submit button in form */}
      {!isMobile && (
        <div className="p-6 pt-0 flex-shrink-0">
          <Button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              form.handleSubmit((values) => onSubmit(values, e))(e);
            }}
            className="w-full bg-construction-600 hover:bg-construction-700"
            disabled={nameExists}
          >
            Adicionar Produto
          </Button>
        </div>
      )}
    </div>
  );
};

export default NewProductMobileForm;
