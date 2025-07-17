
import React from "react";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";

type ProductFormActionsProps = {
  onSubmit: (e?: React.BaseSyntheticEvent) => void;
  nameExists: boolean;
};

const ProductFormActions: React.FC<ProductFormActionsProps> = ({
  onSubmit,
  nameExists
}) => {
  const isMobile = useIsMobile();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onSubmit(e);
  };

  return (
    <>
      {/* Compact submit button for mobile */}
      {isMobile && (
        <div 
          className="border-t bg-white flex-shrink-0 mt-4 pt-4 pb-4 px-4"
          style={{ 
            paddingBottom: 'max(16px, env(safe-area-inset-bottom, 16px))'
          }}
        >
          <Button 
            onClick={handleClick}
            className="w-full bg-construction-600 hover:bg-construction-700"
            disabled={nameExists}
            size="lg"
          >
            Adicionar Produto
          </Button>
        </div>
      )}

      {/* Desktop: Regular submit button in form */}
      {!isMobile && (
        <div className="p-6 pt-0 flex-shrink-0">
          <Button 
            onClick={handleClick}
            className="w-full bg-construction-600 hover:bg-construction-700"
            disabled={nameExists}
          >
            Adicionar Produto
          </Button>
        </div>
      )}
    </>
  );
};

export default ProductFormActions;
