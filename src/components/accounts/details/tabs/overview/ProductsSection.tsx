
import React from "react";
import { AnimatedContainer } from "@/components/ui/animated-container";
import AddAccountProductForm from "../../AddAccountProductForm";

type ProductsSectionProps = {
  account: any;
  onSuccess: () => void;
};

const ProductsSection: React.FC<ProductsSectionProps> = ({ account, onSuccess }) => {
  return (
    <AnimatedContainer delay={200} className="overflow-visible">
      <div className="bg-card rounded-lg border p-4 overflow-visible relative min-h-[200px]">
        <h3 className="text-lg font-semibold mb-4">Adicionar Produtos</h3>
        <div className="overflow-visible relative z-20">
          <AddAccountProductForm
            account={account}
            onSuccess={onSuccess}
            compact={false}
          />
        </div>
      </div>
    </AnimatedContainer>
  );
};

export default ProductsSection;
