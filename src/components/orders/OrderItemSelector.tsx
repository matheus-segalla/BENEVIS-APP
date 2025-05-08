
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
import { Package2, FileText } from "lucide-react";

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

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setCustomPrice(product.price);
    setHasSelected(true);
    setSearchTerm(product.name); // mostra o nome selecionado no campo
  };

  const handleAdd = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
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

  const handleCreateProduct = async (productData: any) => {
    try {
      // Stop propagation at the highest level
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

      // Close ONLY the new product dialog, not the parent dialog
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Erro ao criar produto:", error);
    }
  };

  // Prevent event bubbling for the component
  const handleComponentClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div className="space-y-4" onClick={handleComponentClick}>
      {/* Label for product search */}
      <div>
        <Label className="mb-2 block text-lg flex items-center gap-2 text-blue-700 font-medium">
          <Package2 className="h-5 w-5" />
          <span>Digite aqui para buscar um produto</span>
        </Label>
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <ProductSearch
              products={products}
              onSelectProduct={handleSelectProduct}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              hasSelected={hasSelected}
              setHasSelected={setHasSelected}
              onClickAddProduct={(e) => {
                if (e) e.stopPropagation();
                setIsDialogOpen(true);
              }}
            />
          </div>
        </div>
      </div>

      {/* Campo de observação - altura reduzida para apenas uma linha */}
      <div className={selectedProduct ? '' : 'opacity-50'}>
        <Label className="mb-2 block flex items-center gap-2 text-gray-700">
          <FileText className="h-4 w-4 text-blue-600" />
          <span>Observação do item (opcional)</span>
        </Label>
        <Textarea 
          placeholder="Ex: 4 caixas, vermelho, 50m², etc."
          value={observation}
          onChange={(e) => setObservation(e.target.value)}
          disabled={!selectedProduct}
          rows={1}
          className="resize-none min-h-0 py-1 border-2 border-gray-200 focus-visible:ring-blue-500"
          onClick={(e) => e.stopPropagation()}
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
        onCreateProduct={handleCreateProduct}
        products={products}
      />
    </div>
  );
}
