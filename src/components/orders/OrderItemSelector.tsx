
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Product } from "@/types/models";
import { supabase } from "@/integrations/supabase/client";
import { useData } from "@/context/DataContext";
import ProductSearch from "./ProductSearch";
import ProductQuantityPrice from "./ProductQuantityPrice";
import NewProductDialog from "./NewProductDialog";

type Props = {
  products: Product[];
  onAddItem: (item: { product_id: string; quantity: number; unit_price: number; subtotal: number }) => void;
};

export default function OrderItemSelector({ products, onAddItem }: Props) {
  const { loadProducts } = useData();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [customPrice, setCustomPrice] = useState<number>(0);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newProductName, setNewProductName] = useState("");
  const [newProductUnit, setNewProductUnit] = useState("UN");
  const [newProductPrice, setNewProductPrice] = useState<number>(0);

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setCustomPrice(product.price);
  };

  const handleAdd = () => {
    if (!selectedProduct) return;

    const subtotal = quantity * customPrice;

    onAddItem({
      product_id: selectedProduct.id,
      quantity,
      unit_price: customPrice,
      subtotal,
    });

    // Limpar
    setSelectedProduct(null);
    setQuantity(1);
    setCustomPrice(0);
  };

  const handleCreateProduct = async (e: React.MouseEvent<HTMLButtonElement>) => {
    // Impedir propagação do evento para evitar que o modal de edição de pedido seja fechado
    e.preventDefault();
    e.stopPropagation();

    if (!newProductName || newProductPrice <= 0) return;

    try {
      const { data, error } = await supabase
        .from('products')
        .insert({
          name: newProductName,
          unit: newProductUnit,
          price: newProductPrice,
          category: "Outros",
        })
        .select()
        .single();

      if (error || !data) {
        console.error("Erro ao criar produto:", error);
        return;
      }

      // Atualiza a lista de produtos
      await loadProducts();

      // Seleciona automaticamente o produto recém-criado
      handleSelectProduct(data);

      // Fecha o dialog
      setIsDialogOpen(false);
      setNewProductName("");
      setNewProductUnit("UN");
      setNewProductPrice(0);

    } catch (error) {
      console.error("Erro ao criar produto:", error);
    }
  };

  return (
    <div className="space-y-4">
      {/* Campo de busca */}
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <ProductSearch
            products={products}
            onSelectProduct={handleSelectProduct}
          />
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDialogOpen(true);
          }}
          className="text-green-600 hover:text-green-700 mt-[2px]"
          title="Cadastrar novo produto"
        >
          <span className="text-xl font-bold">+</span>
        </Button>
      </div>



      {/* Se selecionou produto */}
      {selectedProduct && (
        <ProductQuantityPrice
          selectedProduct={selectedProduct}
          quantity={quantity}
          setQuantity={setQuantity}
          customPrice={customPrice}
          setCustomPrice={setCustomPrice}
          onAddItem={handleAdd}
        />
      )}

      {/* Modal para cadastro rápido */}
      <NewProductDialog
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        newProductName={newProductName}
        setNewProductName={setNewProductName}
        newProductUnit={newProductUnit}
        setNewProductUnit={setNewProductUnit}
        newProductPrice={newProductPrice}
        setNewProductPrice={setNewProductPrice}
        onCreateProduct={handleCreateProduct}
      />
    </div>
  );
}
