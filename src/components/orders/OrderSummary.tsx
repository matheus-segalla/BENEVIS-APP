
import React from "react";
import { CardFooter } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import type { OrderItem } from "@/types/models";

type OrderSummaryProps = {
  items: OrderItem[];
};

const OrderSummary = ({ items }: OrderSummaryProps) => {
  const calculateTotal = () => {
    return items.reduce((total, item) => total + item.quantity * item.unitPrice, 0);
  };

  return (
    <CardFooter className="flex justify-between">
      <div className="font-bold">Total:</div>
      <div className="font-bold text-lg">
        {formatCurrency(calculateTotal())}
      </div>
    </CardFooter>
  );
};

export default OrderSummary;
