
import React, { useState } from "react";
import { useData } from "@/context/DataContext";
import { Product } from "@/types/models";
import { ReceiptItem } from "@/types/receipts";
import { Label } from "@/components/ui/label";
import ProductSearch from "../orders/ProductSearch";
import ProductQuantityPrice from "../orders/ProductQuantityPrice";
import { Textarea } from "@/components/ui/textarea";
import { MessageCircle } from "lucide-react";
import NewProductDialog from "../orders/NewProductDialog";
import { supabase } from "@/integrations/supabase/client";
import { calculateItemSubtotal } from "@/lib/money";

type ReceiptItemSelectorProps = {
  products: Product[];
  onAddItem: (item: Omit<ReceiptItem, "id">) => boolean;
};

const ReceiptItemSelector: React.FC<ReceiptItemSelectorProps> = ({
  products,
  onAddItem,
}) => {
  const { loadProducts } = useData();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [customPrice, setCustomPrice] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [hasSelectedProduct, setHasSelectedProduct] = useState(false);
  const [observation, setObservation] = useState("");
  const [isNewProductDialogOpen, setIsNewProductDialogOpen] = useState(false);

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setCustomPrice(product.price);
    setQuantity(1);
  };

  const handleAddItem = () => {
    if (!selectedProduct || customPrice <= 0 || quantity <= 0) return;

    const success = onAddItem({
      product_id: selectedProduct.id,
      quantity,
      unit_price: customPrice,
      subtotal: calculateItemSubtotal(quantity, customPrice),
      observation: observation.trim() || undefined
    });

    if (success) {
      setSelectedProduct(null);
      setQuantity(1);
      setCustomPrice(0);
      setSearchTerm("");
      setHasSelectedProduct(false);
      setObservation("");
    }
  };

  const handleNewProductClick = () => {
    setIsNewProductDialogOpen(true);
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
      setSearchTerm(data.name);
      setHasSelectedProduct(true);
      
      setIsNewProductDialogOpen(false);
    } catch (error) {
      console.error("Erro ao criar produto:", error);
    }
  };

  return (
    <div className="space-y-4 overflow-visible">
      <div className="space-y-3">
        <Label className="text-receipt-700 font-semibold">Selecionar Produto</Label>
        <ProductSearch
          products={products}
          onSelectProduct={handleSelectProduct}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          hasSelected={hasSelectedProduct}
          setHasSelected={setHasSelectedProduct}
          onClickAddProduct={handleNewProductClick}
        />
      </div>

      {selectedProduct && (
        <div className="space-y-3">
          <ProductQuantityPrice
            selectedProduct={selectedProduct}
            quantity={quantity}
            setQuantity={setQuantity}
            customPrice={customPrice}
            setCustomPrice={setCustomPrice}
            onAddItem={handleAddItem}
            isDisabled={false}
          />
          
          <div className="bg-gradient-to-r from-gray-50 to-receipt-50 p-4 rounded-lg shadow-sm border-t border-gray-200">
            <Label className="flex items-center gap-1 text-gray-700 mb-2">
              <MessageCircle className="h-4 w-4 text-receipt-600" />
              <span>Observação do item (opcional)</span>
            </Label>
            <Textarea 
              placeholder="Exemplo: observações sobre o produto..."
              className="resize-none border-2 border-receipt-100 focus-visible:ring-receipt-500"
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
              rows={2}
            />
          </div>
        </div>
      )}
      
      {/* Diálogo para cadastrar novo produto */}
      <NewProductDialog 
        isOpen={isNewProductDialogOpen}
        setIsOpen={setIsNewProductDialogOpen}
        onCreateProduct={handleCreateProduct}
        products={products}
      />
    </div>
  );
}

export default ReceiptItemSelector;
