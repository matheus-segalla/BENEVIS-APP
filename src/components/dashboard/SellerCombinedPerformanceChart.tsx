
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { formatCurrency } from "@/lib/format";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface SellerCombinedPerformanceChartProps {
  sellerMetrics: Array<{ 
    seller: string; 
    salesValue: number; 
    ordersValue: number; 
    receiptsValue: number; 
    total: number;
  }>;
  showValues?: boolean;
  selectedMonth?: Date;
  isHistorical?: boolean;
}

const SellerCombinedPerformanceChart: React.FC<SellerCombinedPerformanceChartProps> = ({ 
  sellerMetrics, 
  showValues = true,
  selectedMonth,
  isHistorical = false
}) => {
  // Formatar dados para o gráfico
  const chartData = React.useMemo(() => {
    return sellerMetrics.map(item => ({
      name: item.seller,
      vendas: item.salesValue,
      pedidos: item.ordersValue,
      recibos: item.receiptsValue,
      total: item.total
    }));
  }, [sellerMetrics]);

  const getTitle = () => {
    if (isHistorical) {
      return "Desempenho Total Histórico por Vendedor";
    }
    if (selectedMonth) {
      return `Desempenho por Vendedor - ${format(selectedMonth, 'MMMM yyyy', { locale: ptBR })}`;
    }
    return "Desempenho por Vendedor";
  };

  const getBarColors = () => {
    if (!showValues) {
      return {
        vendas: "#cccccc",
        pedidos: "#dddddd",
        recibos: "#eeeeee"
      };
    }
    return {
      vendas: "#3b82f6",
      pedidos: "#0ea5e9", 
      recibos: "#06b6d4"
    };
  };

  const colors = getBarColors();

  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle>{getTitle()}</CardTitle>
        {selectedMonth && !isHistorical && (
          <p className="text-sm text-muted-foreground">
            Dados referentes ao mês selecionado
          </p>
        )}
        {isHistorical && (
          <p className="text-sm text-muted-foreground">
            Total acumulado de todas as vendas, pedidos e recibos
          </p>
        )}
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{
                top: 10,
                right: 30,
                left: 30,
                bottom: 50,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                angle={-45}
                textAnchor="end" 
                height={70}
                fontSize={12}
              />
              <YAxis 
                tickFormatter={(value) => {
                  if (!showValues) return "XXXX";
                  return formatCurrency(value).replace('R$', '');
                }}
              />
              <Tooltip 
                formatter={(value: number, name: string) => {
                  if (!showValues) return ["XXXX", name];
                  
                  const labels = {
                    vendas: "Vendas",
                    pedidos: "Pedidos", 
                    recibos: "Recibos"
                  };
                  
                  return [formatCurrency(value), labels[name as keyof typeof labels] || name];
                }}
                contentStyle={!showValues ? { display: 'none' } : undefined}
              />
              <Legend 
                formatter={(value) => {
                  const labels = {
                    vendas: "Vendas",
                    pedidos: "Pedidos",
                    recibos: "Recibos"
                  };
                  return labels[value as keyof typeof labels] || value;
                }}
              />
              <Bar 
                dataKey="vendas" 
                fill={colors.vendas}
                name="vendas"
              />
              <Bar 
                dataKey="pedidos" 
                fill={colors.pedidos}
                name="pedidos"
              />
              <Bar 
                dataKey="recibos" 
                fill={colors.recibos}
                name="recibos"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default SellerCombinedPerformanceChart;
