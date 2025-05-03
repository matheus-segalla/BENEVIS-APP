
import React, { useState } from "react";
import { Product } from "@/types/models";
import { supabase } from "@/integrations/supabase/client";
import { useData } from "@/context/DataContext";
import ProductSearch from "./ProductSearch";
import ProductQuantityPrice from "./ProductQuantityPrice";
import NewProductDialog from "./NewProductDialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  products: Product[];
  onAddItem: (item: {
    product_id: string;
    quantity: number;
    unit_price: number;
    subtotal: number;
    observation?: string;
  }) => void;
};

export default function OrderItemSelector({ products, onAddItem }: Props) {
  const { loadProducts } = useData();

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [customPrice, setCustomPrice] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [hasSelected, setHasSelected] = useState(false);
  const [observation, setObservation] = useState("");

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newProductName, setNewProductName] = useState("");
  const [newProductUnit, setNewProductUnit] = useState("UN");
  const [newProductPrice, setNewProductPrice] = useState(0);

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setCustomPrice(product.price);
    setHasSelected(true);
    setSearchTerm(product.name); // mostra o nome selecionado no campo
  };

  const handleAdd = () => {
    if (!selectedProduct) return;

    const subtotal = quantity * customPrice;

    onAddItem({
      product_id: selectedProduct.id,
      quantity,
      unit_price: customPrice,
      subtotal,
      observation: observation.trim() || undefined,
    });

    // Limpar campos após adicionar
    setSelectedProduct(null);
    setQuantity(1);
    setCustomPrice(0);
    setSearchTerm("");
    setHasSelected(false);
    setObservation("");
  };

  const handleCreateProduct = async (
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();

    if (!newProductName || newProductPrice <= 0) return;

    try {
      const { data, error } = await supabase
        .from("products")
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

      await loadProducts();
      handleSelectProduct(data); // já preenche o novo item no campo
      setSearchTerm(data.name);  // atualiza visual do input
      setHasSelected(true);

      // Reset dialog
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
      {/* Label for product search */}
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

      {/* Campo de observação - altura reduzida para apenas uma linha */}
      <div className={selectedProduct ? '' : 'opacity-50'}>
        <Label className="mb-2 block">Observação do item (opcional)</Label>
        <Textarea 
          placeholder="Ex: 4 caixas, vermelho, 50m², etc."
          value={observation}
          onChange={(e) => setObservation(e.target.value)}
          disabled={!selectedProduct}
          rows={1}
          className="resize-none min-h-0 py-1"
        />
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
