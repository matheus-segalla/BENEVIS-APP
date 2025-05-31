
import React from "react";
import { Edit, Trash2 } from "lucide-react";
import { MobileCardList, MobileCardItem } from "@/components/ui/mobile-card-list";
import { Badge } from "@/components/ui/badge";
import type { Customer } from "@/types/models";

interface MobileCustomersListProps {
  customers: Customer[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  getAccountBalance: (customerId: string) => number;
  isLoading?: boolean;
}

const MobileCustomersList: React.FC<MobileCustomersListProps> = ({
  customers,
  onEdit,
  onDelete,
  getAccountBalance,
  isLoading = false
}) => {
  const cardItems: MobileCardItem[] = customers.map((customer) => {
    const balance = getAccountBalance(customer.id);
    
    return {
      id: customer.id,
      title: customer.name,
      subtitle: customer.phone || "Sem telefone",
      status: balance > 0 ? {
        label: `R$ ${balance.toFixed(2)}`,
        variant: "destructive" as const
      } : {
        label: "R$ 0,00",
        variant: "outline" as const
      },
      fields: [
        {
          label: "Telefone",
          value: customer.phone || "Não informado"
        },
        {
          label: "Endereço",
          value: customer.address || "Não informado",
          className: "col-span-2"
        },
        {
          label: "Saldo",
          value: balance > 0 ? (
            <Badge className="bg-red-100 text-red-800">
              R$ {balance.toFixed(2)}
            </Badge>
          ) : (
            <Badge className="bg-green-100 text-green-800">
              R$ 0,00
            </Badge>
          ),
          className: "text-right"
        }
      ],
      actions: [
        {
          label: "Editar",
          icon: <Edit className="h-4 w-4" />,
          onClick: () => onEdit(customer.id)
        },
        {
          label: "Excluir",
          icon: <Trash2 className="h-4 w-4" />,
          onClick: () => onDelete(customer.id),
          variant: "destructive" as const
        }
      ]
    };
  });

  return (
    <div className="md:hidden">
      <MobileCardList
        items={cardItems}
        isLoading={isLoading}
        emptyState={
          <div className="text-center py-8">
            <p className="text-muted-foreground">Nenhum cliente encontrado</p>
          </div>
        }
      />
    </div>
  );
};

export default MobileCustomersList;
