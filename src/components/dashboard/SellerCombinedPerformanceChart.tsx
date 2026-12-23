
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { formatCurrency } from "@/lib/format";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useIsMobile } from "@/hooks/use-mobile";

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

const formatCompactAxis = (value: number): string => {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`;
  }
  return String(Math.round(value));
};

const SellerCombinedPerformanceChart: React.FC<SellerCombinedPerformanceChartProps> = ({ 
  sellerMetrics, 
  showValues = true,
  selectedMonth,
  isHistorical = false
}) => {
  const isMobile = useIsMobile();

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

  const colors = !showValues
    ? { vendas: "#cccccc", pedidos: "#dddddd", recibos: "#eeeeee" }
    : { vendas: "#3b82f6", pedidos: "#0ea5e9", recibos: "#06b6d4" };

  return (
    <Card className="col-span-full">
      <CardHeader className="p-4 sm:p-6 pb-2">
        <CardTitle className="text-base sm:text-xl">{getTitle()}</CardTitle>
        {selectedMonth && !isHistorical && (
          <p className="text-xs sm:text-sm text-muted-foreground">
            Dados referentes ao mês selecionado
          </p>
        )}
        {isHistorical && (
          <p className="text-xs sm:text-sm text-muted-foreground">
            Total acumulado de todas as vendas, pedidos e recibos
          </p>
        )}
      </CardHeader>
      <CardContent className="p-3 sm:p-6 pt-2">
        {chartData.length === 0 ? (
          <div className="h-56 flex items-center justify-center text-sm text-muted-foreground">
            Nenhum dado disponível para o período selecionado.
          </div>
        ) : (
          <div className="h-72 sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={
                  isMobile
                    ? { top: 8, right: 8, left: -12, bottom: 28 }
                    : { top: 10, right: 24, left: 16, bottom: 40 }
                }
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={isMobile ? -30 : -35}
                  textAnchor="end" 
                  height={isMobile ? 52 : 64}
                  fontSize={isMobile ? 11 : 12}
                  interval={0}
                />
                <YAxis 
                  width={isMobile ? 48 : 68}
                  fontSize={isMobile ? 11 : 12}
                  tickFormatter={(value) => {
                    if (!showValues) return "••••";
                    return isMobile
                      ? formatCompactAxis(value)
                      : formatCurrency(value).replace("R$", "").trim();
                  }}
                />
                <Tooltip 
                  formatter={(value: number, name: string) => {
                    if (!showValues) return ["••••", name];
                    const labels: Record<string, string> = {
                      vendas: "Vendas",
                      pedidos: "Pedidos", 
                      recibos: "Recibos"
                    };
                    return [formatCurrency(value), labels[name] || name];
                  }}
                  contentStyle={!showValues ? { display: "none" } : undefined}
                />
                <Legend 
                  wrapperStyle={{ fontSize: isMobile ? 11 : 12 }}
                  formatter={(value) => {
                    const labels: Record<string, string> = {
                      vendas: "Vendas",
                      pedidos: "Pedidos",
                      recibos: "Recibos"
                    };
                    return labels[value] || value;
                  }}
                />
                <Bar dataKey="vendas" fill={colors.vendas} name="vendas" isAnimationActive={!isMobile} />
                <Bar dataKey="pedidos" fill={colors.pedidos} name="pedidos" isAnimationActive={!isMobile} />
                <Bar dataKey="recibos" fill={colors.recibos} name="recibos" isAnimationActive={!isMobile} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SellerCombinedPerformanceChart;
