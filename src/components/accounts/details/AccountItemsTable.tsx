
import React, { useState } from "react";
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

type AccountItemsTableProps = {
  items: any[];
};

const AccountItemsTable: React.FC<AccountItemsTableProps> = ({ items }) => {
  // State for filters
  const [timeFilter, setTimeFilter] = useState<'all' | 'today' | 'week'>('all');
  
  if (items.length === 0) {
    return <p className="text-muted-foreground">Nenhuma movimentação registrada</p>;
  }

  // Filter items based on the selected time
  const filteredItems = items.filter(item => {
    if (timeFilter === 'all') return true;
    
    const itemDate = new Date(item.created_at);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (timeFilter === 'today') {
      return itemDate >= today;
    }
    
    if (timeFilter === 'week') {
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - 7);
      weekStart.setHours(0, 0, 0, 0);
      return itemDate >= weekStart;
    }
    
    return true;
  });

  // Sort items by creation date (newest first for better UX)
  const sortedItems = [...filteredItems].sort((a, b) => 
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
    <div className="space-y-4">
      {/* Time filters */}
      <div className="flex gap-2">
        <Button 
          variant={timeFilter === 'all' ? "secondary" : "outline"} 
          size="sm"
          onClick={() => setTimeFilter('all')}
        >
          Todas
        </Button>
        <Button 
          variant={timeFilter === 'today' ? "secondary" : "outline"} 
          size="sm"
          onClick={() => setTimeFilter('today')}
        >
          Hoje
        </Button>
        <Button 
          variant={timeFilter === 'week' ? "secondary" : "outline"} 
          size="sm"
          onClick={() => setTimeFilter('week')}
        >
          Última semana
        </Button>
      </div>

      {/* Items table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data/Hora</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead>Detalhes</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Quem retirou</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Object.entries(groupedItems).map(([date, dateItems]) => (
              <React.Fragment key={date}>
                <TableRow className="bg-muted/30">
                  <TableCell colSpan={5} className="font-medium py-1.5">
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
                  </TableRow>
                ))}
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default AccountItemsTable;
