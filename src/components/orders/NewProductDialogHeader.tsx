
import React from "react";
import { DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

type NewProductDialogHeaderProps = {
  onClose: () => void;
};

const NewProductDialogHeader: React.FC<NewProductDialogHeaderProps> = ({ onClose }) => {
  return (
    <DialogHeader className="relative">
      <DialogTitle>Cadastrar Novo Produto</DialogTitle>
      <DialogDescription>
        Preencha as informações do produto abaixo.
      </DialogDescription>
      <Button
        variant="ghost"
        size="icon"
        className="absolute right-0 top-0 h-6 w-6 opacity-70 hover:opacity-100"
        onClick={onClose}
      >
        <X className="h-4 w-4" />
        <span className="sr-only">Fechar</span>
      </Button>
    </DialogHeader>
  );
};

export default NewProductDialogHeader;
