
import React from 'react';
import { Badge } from "@/components/ui/badge";

interface CustomerBalanceBadgeProps {
  balance: number;
}

export const CustomerBalanceBadge: React.FC<CustomerBalanceBadgeProps> = ({ balance }) => {
  if (balance > 0) {
    return (
      <Badge className="bg-red-100 text-red-800 hover:bg-red-200">
        R$ {balance.toFixed(2)}
      </Badge>
    );
  }
  
  return (
    <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
      R$ 0,00
    </Badge>
  );
};
