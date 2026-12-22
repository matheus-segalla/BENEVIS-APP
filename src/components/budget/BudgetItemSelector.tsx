
import React, { useState } from "react";
import { Product } from "@/types/models";
import { supabase } from "@/integrations/supabase/client";
import { useData } from "@/context/DataContext";
import ProductSearch from "../orders/ProductSearch";
import ProductQuantityPrice from "../orders/ProductQuantityPrice";
import NewProductDialog from "../orders/NewProductDialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MessageCircle } from "lucide-react";
import type { DraftBudgetItem } from "@/types/budget";
import { Card } from "../ui/card";
import { calculateItemSubtotal, parseDecimalInput, roundCurrency } from "@/lib/money";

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
    setSearchTerm(product.name);
  };

  const handleAdd = () => {
    if (!selectedProduct || customPrice <= 0 || quantity <= 0) return false;

    const subtotal = calculateItemSubtotal(quantity, customPrice);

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
      handleSelectProduct(data);
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Erro ao criar produto:", error);
    }
  };

  return (
    <Card className="space-y-4 p-4 shadow-md border-budget-100 overflow-visible">
      <div className="space-y-3">
        <Label className="text-budget-700 font-semibold">Selecionar Produto</Label>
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

      {selectedProduct && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 border-t border-gray-200 pt-4 bg-gradient-to-r from-gray-50 to-budget-50 p-4 rounded-lg shadow-sm">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="flex items-center gap-1 text-gray-700">
                  <span className="h-4 w-4 text-budget-600">#</span>
                  <span>Quantidade</span>
                </Label>
                <input
                  type="number"
                  min={0.001}
                  step="0.001"
                  value={Number.isFinite(quantity) && quantity > 0 ? quantity : ""}
                  onChange={(e) => setQuantity(parseDecimalInput(e.target.value, 3))}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full border-2 border-budget-100 focus-visible:ring-budget-500 rounded mt-1 px-3 py-1"
                />
              </div>
              <div>
                <Label className="text-gray-700">Unid.</Label>
                <input
                  type="text"
                  value={selectedProduct?.unit || "un"}
                  readOnly
                  onClick={(e) => e.stopPropagation()}
                  disabled
                  className="bg-gray-100 w-full border border-gray-200 rounded mt-1 px-3 py-1"
                />
              </div>
            </div>
            <div>
              <Label className="flex items-center gap-1 text-gray-700">
                <span className="h-4 w-4 text-budget-600">$</span>
                <span>Preço Unitário (editar)</span>
              </Label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={Number.isFinite(customPrice) ? customPrice : ""}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => setCustomPrice(roundCurrency(parseDecimalInput(e.target.value, 2)))}
                className="w-full border-2 border-budget-100 focus-visible:ring-budget-500 rounded mt-1 px-3 py-1"
              />
            </div>
            <div className="flex items-end">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  handleAdd();
                }}
                className="w-full bg-budget-600 hover:bg-budget-700 text-white font-medium shadow-sm transition-colors rounded px-4 py-2"
              >
                <span className="flex items-center justify-center">
                  <span className="mr-1">+</span>
                  Adicionar Produto
                </span>
              </button>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-gray-50 to-budget-50 p-4 rounded-lg shadow-sm border-t border-gray-200">
            <Label className="flex items-center gap-1 text-gray-700 mb-2">
              <MessageCircle className="h-4 w-4 text-budget-600" />
              <span>Observação do item (opcional)</span>
            </Label>
            <Textarea 
              placeholder="Exemplo: especificações adicionais do produto..."
              className="resize-none border-2 border-budget-100 focus-visible:ring-budget-500"
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
              rows={2}
            />
          </div>
        </div>
      )}
      
      {/* Diálogo para cadastrar novo produto */}
      <NewProductDialog 
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        onCreateProduct={handleCreateProduct}
        products={products}
      />
    </Card>
  );
};
