
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useData } from "@/context/DataContext";
import type { Product } from "@/types/models";
import ProductImageUpload from "./ProductImageUpload";
import { toast } from "sonner";

const PRODUCT_CATEGORIES = [
  'Materiais de Construção', 
  'Ferramentas', 
  'Elétrico', 
  'Hidráulico', 
  'Acabamento', 
  'Jardim', 
  'Pintura', 
  'Geral'
] as const;

const ProductForm: React.FC<{
  product?: Product;
  onSubmitSuccess?: () => void;
}> = ({ product, onSubmitSuccess }) => {
  const { products, addProduct, updateProduct } = useData();
  const [nameExists, setNameExists] = useState(false);
  const [suggestedProducts, setSuggestedProducts] = useState<Product[]>([]);
  const [typedName, setTypedName] = useState(product?.name || "");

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

  // Função que verifica se um nome já existe
  const checkNameExists = (name: string) => {
    if (!name) return;
    
    // Nome normalizado para comparação (sem espaços extras e caixa alta)
    const normalizedName = name.trim().toUpperCase();
    
    // Verificar se já existe um produto com o mesmo nome
    const exists = products.some(p => 
      p.name.trim().toUpperCase() === normalizedName && 
      (!product || p.id !== product.id)
    );

    setNameExists(exists);

    // Buscar sugestões enquanto digita
    if (name.length > 1) {
      const matches = products
        .filter(p => 
          p.name.toUpperCase().includes(normalizedName) && 
          (!product || p.id !== product.id)
        )
        .slice(0, 5);
      setSuggestedProducts(matches);
    } else {
      setSuggestedProducts([]);
    }

    return !exists;
  };

  // Efeito para verificar o nome inicial
  useEffect(() => {
    if (typedName) {
      checkNameExists(typedName);
    }
  }, [typedName, products]);

  // Converter nome para maiúsculo e verificar se já existe
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const uppercaseValue = value.toUpperCase();
    
    setTypedName(uppercaseValue);
    form.setValue("name", uppercaseValue);
    checkNameExists(uppercaseValue);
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
          setSuggestedProducts([]);
        }
        onSubmitSuccess?.();
      }
    } catch (error) {
      console.error("Form submission error:", error);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="image_url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Imagem do Produto</FormLabel>
              <FormControl>
                <ProductImageUpload
                  imageUrl={field.value}
                  onImageChange={(url) => field.onChange(url)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem className="relative">
              <FormLabel>Nome do Produto</FormLabel>
              <FormControl>
                <div>
                  <Input 
                    placeholder="Ex: CIMENTO PORTLAND 50KG" 
                    {...field} 
                    onChange={handleNameChange}
                    value={field.value.toUpperCase()}
                    className={nameExists ? "border-red-500" : ""}
                  />
                  {suggestedProducts.length > 0 && (
                    <div className="absolute z-10 mt-1 w-full bg-white border rounded-md shadow-lg max-h-60 overflow-auto">
                      <div className="p-2 text-sm font-medium border-b">Produtos similares:</div>
                      {suggestedProducts.map((p) => (
                        <div 
                          key={p.id} 
                          className="p-2 hover:bg-gray-100 cursor-pointer text-sm"
                        >
                          <div className="font-medium">{p.name}</div>
                          <div className="text-xs text-gray-500">
                            {p.unit} - R$ {p.price.toFixed(2)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </FormControl>
              <FormMessage />
              {nameExists && (
                <div className="text-red-500 text-sm">Um produto com este nome já existe</div>
              )}
            </FormItem>
          )}
        />

        {/* Vamos manter os campos restantes do formulário igual */}
        <FormField
          control={form.control}
          name="unit"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Unidade de Medida</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma unidade" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="unidade">Unidade</SelectItem>
                  <SelectItem value="kg">Kilogramas (kg)</SelectItem>
                  <SelectItem value="m²">Metro Quadrado (m²)</SelectItem>
                  <SelectItem value="m³">Metro Cúbico (m³)</SelectItem>
                  <SelectItem value="m">Metro (m)</SelectItem>
                  <SelectItem value="saco">Saco</SelectItem>
                  <SelectItem value="barra">Barra</SelectItem>
                  <SelectItem value="litro">Litro</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Categoria do Produto</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma categoria" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {PRODUCT_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Preço (R$)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button 
          type="submit" 
          className="bg-construction-600 hover:bg-construction-700"
          disabled={nameExists}
        >
          {product ? "Atualizar Produto" : "Adicionar Produto"}
        </Button>
      </form>
    </Form>
  );
};

export default ProductForm;
