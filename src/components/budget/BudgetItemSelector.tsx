
import React, { useState } from "react";
import { Product } from "@/types/models";
import { supabase } from "@/integrations/supabase/client";
import { useData } from "@/context/DataContext";
import ProductSearch from "../orders/ProductSearch";
import ProductQuantityPrice from "../orders/ProductQuantityPrice";
import NewProductDialog from "../orders/NewProductDialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { DraftBudgetItem } from "@/types/budget";

type Props = {
  products: Product[];
  onAddItem: (item: DraftBudgetItem) => boolean;
};

export default function BudgetItemSelector({ products, onAddItem }: Props) {
  const { loadProducts } = useData();

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [customPrice, setCustomPrice] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [hasSelected, setHasSelected] = useState(false);
  const [observation, setObservation] = useState("");

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setCustomPrice(product.price);
    setHasSelected(true);
    setSearchTerm(product.name); // mostra o nome selecionado no campo
  };

  const handleAdd = () => {
    if (!selectedProduct) return false;

    const subtotal = quantity * customPrice;

    const success = onAddItem({
      product_id: selectedProduct.id,
      quantity,
      unit_price: customPrice,
      subtotal,
      observation: observation.trim() || undefined,
    });

    if (success) {
      // Limpar campos após adicionar
      setSelectedProduct(null);
      setQuantity(1);
      setCustomPrice(0);
      setSearchTerm("");
      setHasSelected(false);
      setObservation("");
    }
    
    return success;
  };

  const handleCreateProduct = async (productData: any) => {
    try {
      const { data, error } = await supabase
        .from("products")
        .insert(productData)
        .select()
        .single();

      if (error || !data) {
        console.error("Erro ao criar produto:", error);
        return;
      }

      await loadProducts();
      handleSelectProduct(data); // já preenche o novo item no campo
      setSearchTerm(data.name);  // atualiza visual do input
      setHasSelected(true);

      // Close dialog
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Erro ao criar produto:", error);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Label className="mb-2 block">Digite aqui para buscar um produto</Label>
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <ProductSearch
              products={products}
              onSelectProduct={handleSelectProduct}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              hasSelected={hasSelected}
              setHasSelected={setHasSelected}
              onClickAddProduct={() => setIsDialogOpen(true)}
            />
          </div>
        </div>
      </div>

      {/* Campo de observação - modificado para ter uma altura mais adequada */}
      <div className={selectedProduct ? '' : 'opacity-50'}>
        <Label className="mb-2 block">Observação do item (opcional)</Label>
        <Select 
          value={observation} 
          onValueChange={setObservation} 
          disabled={!selectedProduct}
        >
          <SelectTrigger className="w-full h-9">
            <SelectValue placeholder="Sem observação" />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            <SelectItem value="">Sem observação</SelectItem>
            <SelectItem value="4 caixas">4 caixas</SelectItem>
            <SelectItem value="Vermelho">Vermelho</SelectItem>
            <SelectItem value="50m²">50m²</SelectItem>
            <SelectItem value="Prioritário">Prioritário</SelectItem>
            <SelectItem value="Entrega rápida">Entrega rápida</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Always display the quantity/price form, but disable when no product is selected */}
      <ProductQuantityPrice
        selectedProduct={selectedProduct}
        quantity={quantity}
        setQuantity={setQuantity}
        customPrice={customPrice}
        setCustomPrice={setCustomPrice}
        onAddItem={handleAdd}
        isDisabled={!selectedProduct}
      />

      {/* Dialog para cadastro rápido de produto */}
      <NewProductDialog
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        onCreateProduct={handleCreateProduct}
        products={products}
      />
    </div>
  );
}
