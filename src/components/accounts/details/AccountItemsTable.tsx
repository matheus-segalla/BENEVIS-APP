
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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/format";
import { Edit, Trash2 } from "lucide-react";

type AccountItemsTableProps = {
  items: any[];
  onEdit?: (item: any) => void;
  onDelete?: (item: any) => void;
};

const AccountItemsTable: React.FC<AccountItemsTableProps> = ({ 
  items,
  onEdit,
  onDelete
}) => {
  if (items.length === 0) {
    return <p className="text-muted-foreground">Nenhuma movimentação registrada</p>;
  }

  // Sort items by creation date (newest first for better UX)
  const sortedItems = [...items].sort((a, b) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  // Group items by date for better organization
  const groupedItems: {[key: string]: typeof items} = {};
  sortedItems.forEach(item => {
    const date = format(new Date(item.created_at), 'dd/MM/yyyy');
    if (!groupedItems[date]) {
      groupedItems[date] = [];
    }
    groupedItems[date].push(item);
  });

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Data/Hora</TableHead>
            <TableHead>Descrição</TableHead>
            <TableHead>Detalhes</TableHead>
            <TableHead>Valor</TableHead>
            <TableHead>Quem retirou</TableHead>
            {(onEdit || onDelete) && <TableHead>Ações</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Object.entries(groupedItems).map(([date, dateItems]) => (
            <React.Fragment key={date}>
              <TableRow className="bg-muted/30">
                <TableCell colSpan={onEdit || onDelete ? 6 : 5} className="font-medium py-1.5">
                  {date}
                </TableCell>
              </TableRow>
              {dateItems.map((item) => (
                <TableRow key={item.id} className="hover:bg-muted/50">
                  <TableCell className="text-sm text-muted-foreground">
                    {format(new Date(item.created_at), 'HH:mm')}
                  </TableCell>
                  <TableCell>{item.description}</TableCell>
                  <TableCell>
                    {item.product_id && item.quantity && (
                      <div className="space-y-1">
                        <span className="text-sm text-muted-foreground block">
                          {item.quantity} {item.quantity > 1 ? 'unidades' : 'unidade'} x {formatCurrency(item.unit_price)}
                        </span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={item.type === 'debit' ? "construction" : "benevis"}
                      className="font-medium"
                    >
                      {formatCurrency(item.amount)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {item.retirada_por ? (
                      <span className="text-sm font-medium">
                        {item.retirada_por}
                      </span>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  {(onEdit || onDelete) && (
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {onEdit && item.type === 'debit' && item.product_id && (
                          <Button 
                            variant="outline" 
                            size="icon" 
                            className="h-8 w-8" 
                            onClick={() => onEdit(item)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                        {onDelete && item.type === 'debit' && item.product_id && (
                          <Button 
                            variant="destructive" 
                            size="icon" 
                            className="h-8 w-8" 
                            onClick={() => onDelete(item)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </React.Fragment>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default AccountItemsTable;
