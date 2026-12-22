
import React from "react";
import { formatCurrency } from "@/lib/format";
import { formatSellerName } from "@/constants/business";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Eye, Edit, Trash2 } from "lucide-react";
import { MobileCardList, MobileCardItem } from "@/components/ui/mobile-card-list";
import type { Order } from "@/types/orders";

type MobileOrdersListProps = {
  orders: Order[];
  onViewOrder: (order: Order) => void;
  onEditOrder: (order: Order) => void;
  onDeleteOrder: (orderId: string) => void;
  isProcessingAction: boolean;
  title?: string;
};

export default function MobileOrdersList({
  orders,
  onViewOrder,
  onEditOrder,
  onDeleteOrder,
  isProcessingAction,
  title
}: MobileOrdersListProps) {
  const cardItems: MobileCardItem[] = orders.map((order) => ({
    id: order.id,
    title: `Pedido #${order.id.slice(-8)}`,
    subtitle: order.customer?.name || "Cliente não especificado",
    status: {
      label: "Ativo",
      variant: "default" as const
    },
    fields: [
      {
        label: "Data",
        value: format(new Date(order.order_date), "dd/MM/yyyy", { locale: ptBR })
      },
      {
        label: "Total",
        value: formatCurrency(order.total),
        className: "text-right"
      },
      {
        label: "Itens",
        value: `${order.items?.length || 0} item(s)`
      },
      {
        label: "Vendedor",
        value: order.seller ? formatSellerName(order.seller) : "Não informado"
      }
    ],
    actions: [
      {
        label: "Visualizar",
        icon: <Eye className="h-4 w-4" />,
        onClick: () => onViewOrder(order)
      },
      {
        label: "Editar",
        icon: <Edit className="h-4 w-4" />,
        onClick: () => onEditOrder(order)
      },
      {
        label: "Excluir",
        icon: <Trash2 className="h-4 w-4" />,
        onClick: () => onDeleteOrder(order.id),
        variant: "destructive" as const
      }
    ]
  }));

  return (
    <div className="md:hidden">
      {title && (
        <div className="bg-muted/40 px-4 py-3 border rounded-t-xl">
          <h3 className="text-sm font-semibold">{title}</h3>
        </div>
      )}
      <div className={title ? "border-x border-b rounded-b-xl bg-white p-4" : ""}>
        <MobileCardList
          items={cardItems}
          isLoading={isProcessingAction}
          emptyState={
            <div className="text-center py-8">
              <p className="text-muted-foreground">Nenhum pedido encontrado</p>
            </div>
          }
        />
      </div>
    </div>
  );
}
