
import React from "react";
import { formatCurrency } from "@/lib/format";
import { ImageOff, Edit, Trash2 } from "lucide-react";
import { MobileCardList, MobileCardItem } from "@/components/ui/mobile-card-list";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@/types/models";

interface MobileProductsListProps {
  products: Product[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

const MobileProductsList: React.FC<MobileProductsListProps> = ({
  products,
  onEdit,
  onDelete,
  isLoading = false
}) => {
  const cardItems: MobileCardItem[] = products.map((product) => ({
    id: product.id,
    title: product.name,
    subtitle: product.category,
    status: {
      label: product.unit,
      variant: "outline" as const
    },
    fields: [
      {
        label: "Categoria",
        value: <Badge variant="outline" className="bg-muted/50">{product.category}</Badge>
      },
      {
        label: "Preço",
        value: formatCurrency(product.price),
        className: "text-right font-medium"
      },
      {
        label: "Unidade",
        value: product.unit
      },
      {
        label: "Imagem",
        value: product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-8 h-8 object-cover rounded border"
          />
        ) : (
          <div className="w-8 h-8 bg-muted rounded flex items-center justify-center">
            <ImageOff className="w-4 h-4 text-muted-foreground" />
          </div>
        )
      }
    ],
    actions: [
      {
        label: "Editar",
        icon: <Edit className="h-4 w-4" />,
        onClick: () => onEdit(product.id)
      },
      {
        label: "Excluir",
        icon: <Trash2 className="h-4 w-4" />,
        onClick: () => onDelete(product.id),
        variant: "destructive" as const
      }
    ]
  }));

  return (
    <div className="md:hidden">
      <MobileCardList
        items={cardItems}
        isLoading={isLoading}
        emptyState={
          <div className="text-center py-8">
            <p className="text-muted-foreground">Nenhum produto encontrado</p>
          </div>
        }
      />
    </div>
  );
};

export default MobileProductsList;
