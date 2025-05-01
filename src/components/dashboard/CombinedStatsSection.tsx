
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

interface CombinedStatsProps {
  totalSales: {
    count: number;
    value: number;
  };
  totalOrders: {
    count: number;
    value: number;
  };
  combinedTotal: number;
  products: any[];
  customers: any[];
  totalOutstanding: number;
}

const CombinedStatsSection: React.FC<CombinedStatsProps> = ({ 
  totalSales, 
  totalOrders, 
  combinedTotal,
  products,
  customers,
  totalOutstanding
}) => {
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Total Geral (Vendas + Pedidos)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <h3 className="text-lg font-medium mb-2">Vendas</h3>
              <p className="text-2xl font-bold">{formatCurrency(totalSales.value)}</p>
              <p className="text-sm text-muted-foreground">{totalSales.count} vendas</p>
            </div>
            
            <div>
              <h3 className="text-lg font-medium mb-2">Pedidos</h3>
              <p className="text-2xl font-bold">{formatCurrency(totalOrders.value)}</p>
              <p className="text-sm text-muted-foreground">{totalOrders.count} pedidos</p>
            </div>
            
            <div>
              <h3 className="text-lg font-medium mb-2">Total Combinado</h3>
              <p className="text-2xl font-bold">{formatCurrency(combinedTotal)}</p>
              <p className="text-sm text-muted-foreground">
                {totalSales.count + totalOrders.count} transações
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Distribuição de Receita</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    { name: 'Vendas', valor: totalSales.value },
                    { name: 'Pedidos', valor: totalOrders.value }
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(value) => formatCurrency(value).replace('R$', '')} />
                  <Tooltip formatter={(value: number) => [formatCurrency(value), "Valor"]} />
                  <Legend />
                  <Bar dataKey="valor" name="Valor Total" fill="#33C3F0" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Estatísticas Gerais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Total de Produtos</p>
                <p className="text-lg font-bold">{products.length}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total de Clientes</p>
                <p className="text-lg font-bold">{customers.length}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Valor Pendente (Contas)</p>
                <p className="text-lg font-bold">{formatCurrency(totalOutstanding)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default CombinedStatsSection;
