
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
      {/* Fixed submit button for mobile */}
      {isMobile && (
        <div 
          className="border-t bg-white flex-shrink-0 absolute bottom-0 left-0 right-0 z-10"
          style={{ 
            paddingBottom: 'max(16px, env(safe-area-inset-bottom, 16px))',
            paddingTop: '16px',
            paddingLeft: '16px',
            paddingRight: '16px'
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
