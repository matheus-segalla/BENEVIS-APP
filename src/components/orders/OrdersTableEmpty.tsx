
import React from "react";
import { TableCell, TableRow } from "@/components/ui/table";

const OrdersTableEmpty: React.FC = () => {
  return (
    <TableRow>
      <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">
        Nenhum pedido encontrado
      </TableCell>
    </TableRow>
  );
};

export default OrdersTableEmpty;
