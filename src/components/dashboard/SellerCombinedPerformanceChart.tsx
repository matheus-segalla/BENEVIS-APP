
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { formatCurrency } from "@/lib/format";

interface SellerCombinedPerformanceChartProps {
  sellerCombinedChartData: Array<{ 
    seller: string; 
    vendas: number; 
    pedidos: number; 
    recibos: number; 
    total: number;
  }>;
  monthlyData?: Array<{
    month: string;
    salesValue: number;
    ordersValue: number;
    receiptsValue: number;
    total: number;
  }>;
  sellerMonthlyData?: Array<{
    seller: string;
    month: string;
    salesValue: number;
    ordersValue: number;
    receiptsValue: number;
    total: number;
  }>;
  showValues?: boolean;
  viewMode?: 'seller' | 'monthly';
}

const SellerCombinedPerformanceChart: React.FC<SellerCombinedPerformanceChartProps> = ({ 
  sellerCombinedChartData, 
  monthlyData,
  sellerMonthlyData,
  showValues = true,
  viewMode = 'seller'
}) => {
  // Determinar qual conjunto de dados usar
  const chartData = React.useMemo(() => {
    if (viewMode === 'monthly' && monthlyData) {
      return monthlyData.map(item => ({
        name: item.month,
        vendas: item.salesValue,
        pedidos: item.ordersValue,
        recibos: item.receiptsValue,
        total: item.total
      }));
    }
    
    // Modo vendedor (padrão)
    return sellerCombinedChartData.map(item => ({
      name: item.seller,
      vendas: item.vendas,
      pedidos: item.pedidos,
      recibos: item.recibos,
      total: item.total
    }));
  }, [viewMode, monthlyData, sellerCombinedChartData]);

  const getTitle = () => {
    if (viewMode === 'monthly') {
      return "Desempenho Mensal Combinado";
    }
    return "Desempenho Combinado por Vendedor";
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
                bottom: viewMode === 'monthly' ? 80 : 50,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                angle={viewMode === 'monthly' ? -45 : -45}
                textAnchor="end" 
                height={viewMode === 'monthly' ? 100 : 70}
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
