
import React from "react";
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";

type AccountItemsTableProps = {
  items: any[];
};

const AccountItemsTable: React.FC<AccountItemsTableProps> = ({ items }) => {
  if (items.length === 0) {
    return <p className="text-muted-foreground">Nenhuma movimentação registrada</p>;
  }

  // Sort items by creation date (oldest first - chronological order)
  const sortedItems = [...items].sort((a, b) => 
    new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Detalhes</TableHead>
            <TableHead>Descrição</TableHead>
            <TableHead>Valor</TableHead>
            <TableHead>Data</TableHead>
            <TableHead>Quem retirou</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedItems.map((item) => (
            <TableRow key={item.id}>
              <TableCell>
                {item.product_id && item.quantity && (
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground block">
                      {item.quantity} {item.quantity > 1 ? 'unidades' : 'unidade'} x {formatCurrency(item.unit_price)}
                    </span>
                  </div>
                )}
              </TableCell>
              <TableCell>{item.description}</TableCell>
              <TableCell 
                className={item.type === 'debit' ? "font-medium text-red-600" : "font-medium text-green-600"}
              >
                {formatCurrency(item.amount)}
              </TableCell>
              <TableCell>{format(new Date(item.created_at), 'dd/MM/yyyy HH:mm')}</TableCell>
              <TableCell>
                {item.retirada_por ? (
                  <span className="text-sm text-muted-foreground italic">
                    {item.retirada_por}
                  </span>
                ) : (
                  "-"
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default AccountItemsTable;
