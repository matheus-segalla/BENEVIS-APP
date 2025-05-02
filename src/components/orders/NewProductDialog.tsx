
import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type NewProductDialogProps = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  newProductName: string;
  setNewProductName: (name: string) => void;
  newProductUnit: string;
  setNewProductUnit: (unit: string) => void;
  newProductPrice: number;
  setNewProductPrice: (price: number) => void;
  onCreateProduct: (e: React.MouseEvent<HTMLButtonElement>) => void;
};

export default function NewProductDialog({
  isOpen,
  setIsOpen,
  newProductName,
  setNewProductName,
  newProductUnit,
  setNewProductUnit,
  newProductPrice,
  setNewProductPrice,
  onCreateProduct
}: NewProductDialogProps) {
  return (
    <Dialog 
      open={isOpen} 
      onOpenChange={(open) => {
        // Só permite fechar se não estiver aberto, evita loops
        if (!open) setIsOpen(false);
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
              value={newProductName.toUpperCase()}
              onChange={(e) => setNewProductName(e.target.value.toUpperCase())}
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
            onClick={onCreateProduct}
            type="button"
          >
            Salvar Produto
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
