
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Product } from "@/types/models";
import { supabase } from "@/integrations/supabase/client";
import { useData } from "@/context/DataContext";

type Props = {
  products: Product[];
  onAddItem: (item: { product_id: string; quantity: number; unit_price: number; subtotal: number }) => void;
};

export default function OrderItemSelector({ products, onAddItem }: Props) {
  const { loadProducts } = useData(); // Para atualizar a lista de produtos
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [customPrice, setCustomPrice] = useState<number>(0);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newProductName, setNewProductName] = useState("");
  const [newProductUnit, setNewProductUnit] = useState("UN");
  const [newProductPrice, setNewProductPrice] = useState<number>(0);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (value.length > 0) {
      const results = products.filter(p =>
        p.name.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredProducts(results.slice(0, 5));
    } else {
      setFilteredProducts([]);
    }
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setCustomPrice(product.price); // Preenche o preço padrão
    setSearchTerm(product.name);
    setFilteredProducts([]);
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
    setSearchTerm("");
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
      <div className="relative space-y-2">
        <Input
          placeholder="Digite para buscar o produto..."
          value={searchTerm}
          onChange={handleSearch}
        />
        {filteredProducts.length > 0 && (
          <ul className="absolute z-50 w-full border rounded bg-white shadow p-2 max-h-40 overflow-auto mt-1">
            {filteredProducts.map((product) => (
              <li
                key={product.id}
                className="cursor-pointer hover:bg-gray-100 p-2 rounded"
                onClick={() => handleSelectProduct(product)}
              >
                {product.name}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Botão de cadastrar novo produto */}
      <Button 
        variant="outline" 
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDialogOpen(true);
        }}
      >
        Cadastrar Novo Produto
      </Button>

      {/* Se selecionou produto */}
      {selectedProduct && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <Label>Quantidade</Label>
            <Input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
            />
          </div>
          <div>
            <Label>Preço Unitário (editar)</Label>
            <Input
              type="number"
              min={0}
              step="0.01"
              value={customPrice}
              onChange={(e) => setCustomPrice(Number(e.target.value))}
            />
          </div>
          <div className="flex items-end">
            <Button onClick={handleAdd}>
              Adicionar Produto
            </Button>
          </div>
        </div>
      )}

      {/* Modal para cadastro rápido */}
      <Dialog 
        open={isDialogOpen} 
        onOpenChange={(open) => {
          // Só permite fechar se não estiver aberto, evita loops
          if (!open) setIsDialogOpen(false);
        }}
        modal={true}
      >
        <DialogContent className="max-w-md" onClick={(e) => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle>Cadastrar Novo Produto</DialogTitle>
            <DialogDescription>
              Preencha as informações do produto abaixo.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nome do Produto</Label>
              <Input
                value={newProductName}
                onChange={(e) => setNewProductName(e.target.value)}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
            <div>
              <Label>Unidade</Label>
              <Input
                value={newProductUnit}
                onChange={(e) => setNewProductUnit(e.target.value)}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
            <div>
              <Label>Preço</Label>
              <Input
                type="number"
                min={0}
                step="0.01"
                value={newProductPrice}
                onChange={(e) => setNewProductPrice(Number(e.target.value))}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
            <Button 
              onClick={handleCreateProduct}
              type="button"
            >
              Salvar Produto
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
