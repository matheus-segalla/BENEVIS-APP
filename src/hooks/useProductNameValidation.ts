
import { useState, useEffect } from "react";
import type { Product } from "@/types/models";

export const useProductNameValidation = (
  typedName: string, 
  products: Product[], 
  currentProductId?: string
) => {
  const [nameExists, setNameExists] = useState(false);
  const [suggestedProducts, setSuggestedProducts] = useState<Product[]>([]);

  // Function that verifies if a name already exists
  const checkNameExists = (name: string) => {
    if (!name) return false;
    
    // Nome normalizado para comparação (sem espaços extras e caixa alta)
    const normalizedName = name.trim().toUpperCase();
    
    // Verificar se já existe um produto com o mesmo nome, excluindo o produto atual se estiver editando
    const exists = products.some(p => 
      p.name.trim().toUpperCase() === normalizedName && 
      p.id !== currentProductId
    );

    setNameExists(exists);

    // Search for suggestions while typing
    if (name.length > 1) {
      const matches = products
        .filter(p => 
          p.name.toUpperCase().includes(normalizedName) && 
          p.id !== currentProductId
        )
        .slice(0, 5);
      setSuggestedProducts(matches);
    } else {
      setSuggestedProducts([]);
    }

    return exists;
  };

  // Effect to check the initial name
  useEffect(() => {
    if (typedName) {
      checkNameExists(typedName);
    }
  }, [typedName, products, currentProductId]);

  return {
    nameExists,
    suggestedProducts,
    checkNameExists
  };
};
