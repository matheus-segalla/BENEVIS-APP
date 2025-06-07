
import React from "react";
import { DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

type NewProductDialogHeaderProps = {
  onClose: () => void;
};

const NewProductDialogHeader: React.FC<NewProductDialogHeaderProps> = ({ onClose }) => {
  const isMobile = useIsMobile();

  const headerContent = (
    <>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          {isMobile ? (
            <>
              <SheetTitle className="text-lg font-semibold text-left">
                Cadastrar Novo Produto
              </SheetTitle>
              <SheetDescription className="text-sm text-muted-foreground text-left mt-1">
                Preencha as informações do produto abaixo.
              </SheetDescription>
            </>
          ) : (
            <>
              <DialogTitle>Cadastrar Novo Produto</DialogTitle>
              <DialogDescription>
                Preencha as informações do produto abaixo.
              </DialogDescription>
            </>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 opacity-70 hover:opacity-100 shrink-0 ml-4"
          onClick={onClose}
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Fechar</span>
        </Button>
      </div>
    </>
  );

  if (isMobile) {
    return (
      <div className="border-b bg-white p-4">
        {headerContent}
      </div>
    );
  }

  return (
    <DialogHeader className="relative p-6 pb-0">
      {headerContent}
    </DialogHeader>
  );
};

export default NewProductDialogHeader;
