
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
  showValues: boolean;
}

const CombinedStatsSection: React.FC<CombinedStatsProps> = ({ 
  totalSales, 
  totalOrders, 
  combinedTotal,
  products,
  customers,
  totalOutstanding,
  showValues
}) => {
  // Função para renderizar valores borrados ou reais
  const renderValue = (value: string | number) => {
    if (!showValues && typeof value === 'string' && value.includes('R$')) {
      return <span className="blur-sm select-none">R$ XXXXX,XX</span>;
    }
    return value;
  };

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
              <p className="text-2xl font-bold">
                {showValues ? formatCurrency(totalSales.value) : <span className="blur-sm select-none">R$ XXXXX,XX</span>}
              </p>
              <p className="text-sm text-muted-foreground">{totalSales.count} vendas</p>
            </div>
            
            <div>
              <h3 className="text-lg font-medium mb-2">Pedidos</h3>
              <p className="text-2xl font-bold">
                {showValues ? formatCurrency(totalOrders.value) : <span className="blur-sm select-none">R$ XXXXX,XX</span>}
              </p>
              <p className="text-sm text-muted-foreground">{totalOrders.count} pedidos</p>
            </div>
            
            <div>
              <h3 className="text-lg font-medium mb-2">Total Combinado</h3>
              <p className="text-2xl font-bold">
                {showValues ? formatCurrency(combinedTotal) : <span className="blur-sm select-none">R$ XXXXX,XX</span>}
              </p>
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
                  <YAxis 
                    tickFormatter={(value) => {
                      if (!showValues) return "XXXX";
                      return formatCurrency(value).replace('R$', '');
                    }} 
                  />
                  <Tooltip 
                    formatter={(value: number) => {
                      if (!showValues) return ["XXXX", "Valor"];
                      return [formatCurrency(value), "Valor"];
                    }} 
                    contentStyle={!showValues ? { display: 'none' } : undefined}
                  />
                  <Legend />
                  <Bar dataKey="valor" name="Valor Total" fill={showValues ? "#33C3F0" : "#cccccc"} />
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
                <p className="text-lg font-bold">
                  {showValues ? formatCurrency(totalOutstanding) : <span className="blur-sm select-none">R$ XXXXX,XX</span>}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default CombinedStatsSection;
