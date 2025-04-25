
import React from "react";
import { Button } from "@/components/ui/button";
import type { Order } from "@/types/orders";

type OrderFooterProps = {
  total: number;
  order?: Order;
};

const OrderFooter: React.FC<OrderFooterProps> = ({ total, order }) => {
  return (
    <>
      <div className="flex justify-end">
        <div className="text-xl font-bold">
          Total: R$ {total.toFixed(2)}
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit">
          {order ? "Atualizar Pedido" : "Criar Pedido"}
        </Button>
      </div>
    </>
  );
};

export default OrderFooter;
