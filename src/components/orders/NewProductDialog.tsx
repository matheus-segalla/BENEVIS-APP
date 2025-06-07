
import React from "react";
import ResponsiveNewProductDialog from "./dialog/ResponsiveNewProductDialog";
import NewProductDialogHeader from "./NewProductDialogHeader";
import NewProductMobileForm from "./NewProductMobileForm";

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
  const handleClose = () => {
    setIsOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setIsOpen(false);
    }
  };

  return (
    <ResponsiveNewProductDialog 
      isOpen={isOpen} 
      onOpenChange={handleOpenChange}
    >
      <NewProductDialogHeader onClose={handleClose} />
      <NewProductMobileForm 
        onCreateProduct={onCreateProduct}
        products={products}
        onClose={handleClose}
      />
    </ResponsiveNewProductDialog>
  );
}
