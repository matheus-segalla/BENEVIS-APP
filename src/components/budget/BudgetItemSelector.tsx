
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
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 border-t border-gray-200 pt-3 bg-budget-50/40 p-3 sm:p-4 rounded-lg">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="flex items-center gap-1 text-xs sm:text-sm text-gray-700">
                  <span className="text-budget-600 font-semibold">#</span>
                  <span>Quantidade</span>
                </Label>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0.001}
                  step="0.001"
                  value={Number.isFinite(quantity) && quantity > 0 ? quantity : ""}
                  onChange={(e) => setQuantity(parseDecimalInput(e.target.value, 3))}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full h-11 sm:h-10 text-base md:text-sm border-2 border-budget-200 focus-visible:ring-budget-500 rounded-md mt-1 px-3 py-1 bg-white tabular-nums"
                />
              </div>
              <div>
                <Label className="text-xs sm:text-sm text-gray-700">Unid.</Label>
                <input
                  type="text"
                  value={selectedProduct?.unit || "un"}
                  readOnly
                  onClick={(e) => e.stopPropagation()}
                  disabled
                  className="bg-gray-100 w-full h-11 sm:h-10 text-base md:text-sm border border-gray-200 rounded-md mt-1 px-3 py-1"
                />
              </div>
            </div>
            <div>
              <Label className="flex items-center gap-1 text-xs sm:text-sm text-gray-700">
                <span className="text-budget-600 font-semibold">R$</span>
                <span>Preço Unitário</span>
              </Label>
              <input
                type="number"
                inputMode="decimal"
                min={0}
                step="0.01"
                value={Number.isFinite(customPrice) ? customPrice : ""}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => setCustomPrice(roundCurrency(parseDecimalInput(e.target.value, 2)))}
                className="w-full h-11 sm:h-10 text-base md:text-sm border-2 border-budget-200 focus-visible:ring-budget-500 rounded-md mt-1 px-3 py-1 bg-white tabular-nums"
              />
            </div>
            <div className="flex items-end sm:col-span-2 md:col-span-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleAdd();
                }}
                className="w-full h-11 sm:h-10 bg-budget-600 hover:bg-budget-700 active:scale-[0.98] text-white text-sm font-medium shadow-sm transition-colors rounded-md px-4"
              >
                <span className="flex items-center justify-center">
                  <span className="mr-1">+</span>
                  Adicionar Produto
                </span>
              </button>
            </div>
          </div>
          
          <div className="bg-budget-50/40 p-3 sm:p-4 rounded-lg border-t border-gray-200">
            <Label className="flex items-center gap-1 text-xs sm:text-sm text-gray-700 mb-2">
              <MessageCircle className="h-4 w-4 text-budget-600" />
              <span>Observação do item (opcional)</span>
            </Label>
            <Textarea 
              placeholder="Exemplo: especificações adicionais do produto..."
              className="resize-none border-2 border-budget-200 focus-visible:ring-budget-500 bg-white"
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
