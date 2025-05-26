
import React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import NewProductDialogHeader from "./NewProductDialogHeader";
import NewProductForm from "./NewProductForm";

type NewProductDialogProps = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  onCreateProduct: (product: any) => void;
  products: any[];
};

export default function NewProductDialog({
  isOpen,
  setIsOpen,
  onCreateProduct,
  products
}: NewProductDialogProps) {
  // Handle dialog content click to prevent it from bubbling up
  const handleDialogContentClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <Dialog 
      open={isOpen} 
      onOpenChange={(open) => {
        // Só permite fechar se não estiver aberto, evita loops
        if (!open) setIsOpen(false);
      }}
      modal={true}
    >
      <DialogContent className="max-w-md [&>button]:hidden" onClick={handleDialogContentClick}>
        <NewProductDialogHeader onClose={handleClose} />
        <NewProductForm 
          onCreateProduct={onCreateProduct}
          products={products}
          onClose={handleClose}
        />
      </DialogContent>
    </Dialog>
  );
}
