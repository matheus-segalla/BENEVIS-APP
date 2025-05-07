
import React, { useState } from "react";
import { format, isSameDay, isAfter, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { History } from "lucide-react";
import { Link } from "react-router-dom";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { formatCurrency } from "@/lib/format";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Sale = {
  id: string;
  seller: string;
  amount: number;
  created_at: string;
};

interface SalesHistoryProps {
  sales: Sale[];
  showValues?: boolean;
}

const SalesHistory: React.FC<SalesHistoryProps> = ({ sales, showValues = true }) => {
  const [activePeriod, setActivePeriod] = useState<'today' | 'recent' | 'all'>('today');

  const filterSalesByPeriod = () => {
    const now = new Date();
    const threeDaysAgo = subDays(now, 3);
    
    switch (activePeriod) {
      case 'today':
        return sales.filter(sale => {
          const saleDate = new Date(sale.created_at);
          return isSameDay(saleDate, now);
        });
      case 'recent':
        return sales.filter(sale => {
          const saleDate = new Date(sale.created_at);
          return isAfter(saleDate, threeDaysAgo) && !isSameDay(saleDate, now);
        });
      case 'all':
      default:
        return sales;
    }
  };

  const filteredSales = filterSalesByPeriod();
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="h-5 w-5" />
          Histórico de Vendas
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-6">
          <Tabs value={activePeriod} onValueChange={(value) => setActivePeriod(value as 'today' | 'recent' | 'all')}>
            <TabsList className="w-full">
              <TabsTrigger value="today" className="flex-1">Do dia</TabsTrigger>
              <TabsTrigger value="recent" className="flex-1">Últimos 3 dias</TabsTrigger>
              <TabsTrigger value="all" className="flex-1">Todas</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data/Hora</TableHead>
              <TableHead>Vendedor</TableHead>
              <TableHead>Valor</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSales.slice(0, 5).map((sale) => (
              <TableRow key={sale.id}>
                <TableCell>
                  {format(new Date(sale.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                </TableCell>
                <TableCell className="capitalize">{sale.seller}</TableCell>
                <TableCell>
                  {showValues ? (
                    formatCurrency(sale.amount)
                  ) : (
                    <span className="blur-sm select-none">R$ XXX,XX</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {filteredSales.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-muted-foreground">
                  Nenhuma venda encontrada no período selecionado
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {filteredSales.length > 5 && (
          <div className="mt-4 flex justify-center">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious href="#" />
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href="#" isActive>1</PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationNext href="#" />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
        <div className="mt-4 text-center">
          <Link to="/vendas" className="text-sm text-primary hover:underline">
            Ver todas as vendas
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};

export default SalesHistory;
