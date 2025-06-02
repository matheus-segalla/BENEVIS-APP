
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import TimeframeSelector from "./TimeframeSelector";
import SellerPerformanceChart from "./SellerPerformanceChart";
import SellerCombinedPerformanceChart from "./SellerCombinedPerformanceChart";
import SalesHistory from "./SalesHistory";
import { formatCurrency } from "@/lib/format";
import DashboardDateSelector from "./DateSelector";
import { useMonthlyData } from "@/hooks/dashboard/useMonthlyData";

interface SalesPerformanceProps {
  dashboardData: any;
  showValues: boolean;
  selectedDate?: Date;
  onDateChange: (date: Date | undefined) => void;
}

const SalesPerformance: React.FC<SalesPerformanceProps> = ({
  dashboardData,
  showValues,
  selectedDate,
  onDateChange
}) => {
  // Inicializar com o mês atual para o gráfico de vendedores
  const [selectedMonth, setSelectedMonth] = useState<Date | undefined>(new Date());
  const [showHistorical, setShowHistorical] = useState(false);

  const {
    reportPeriod,
    setReportPeriod,
    totalSales,
    dailyMetrics,
    weeklyMetrics,
    monthlyMetrics,
    dailyReceiptMetrics,
    weeklyReceiptMetrics,
    monthlyReceiptMetrics,
    sales,
    orders,
    receipts,
    sellerChartData
  } = dashboardData;

  // Usar dados mensais para o gráfico combinado
  const { sellerMetrics } = useMonthlyData(
    sales,
    orders, 
    receipts,
    showHistorical ? undefined : selectedMonth
  );

  // Create time-based comparison data including receipts
  const timeComparisonData = [
    { name: "Diário", vendas: dailyMetrics.value, recibos: dailyReceiptMetrics.value },
    { name: "Semanal", vendas: weeklyMetrics.value, recibos: weeklyReceiptMetrics.value },
    { name: "Mensal", vendas: monthlyMetrics.value, recibos: monthlyReceiptMetrics.value },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-semibold">Desempenho de Vendas</h2>
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
          <TimeframeSelector 
            reportPeriod={reportPeriod}
            setReportPeriod={setReportPeriod}
            activePeriod={reportPeriod} 
            onPeriodChange={setReportPeriod}
          />
          <DashboardDateSelector
            selectedDate={selectedDate}
            onDateChange={onDateChange}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Vendas (Hoje)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {showValues ? formatCurrency(dailyMetrics.value) : <span className="blur-sm select-none">R$ X.XXX,XX</span>}
            </div>
            <p className="text-muted-foreground text-sm">
              {dailyMetrics.count} vendas
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Vendas (Semana)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {showValues ? formatCurrency(weeklyMetrics.value) : <span className="blur-sm select-none">R$ XX.XXX,XX</span>}
            </div>
            <p className="text-muted-foreground text-sm">
              {weeklyMetrics.count} vendas
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Vendas (Mês)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {showValues ? formatCurrency(monthlyMetrics.value) : <span className="blur-sm select-none">R$ XX.XXX,XX</span>}
            </div>
            <p className="text-muted-foreground text-sm">
              {monthlyMetrics.count} vendas
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Comparativo por Período</CardTitle>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={timeComparisonData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis 
                tickFormatter={(value) => {
                  if (!showValues) return "XXXX";
                  return formatCurrency(value).replace('R$', '');
                }}
              />
              <Tooltip 
                formatter={(value: any, name: string) => {
                  if (!showValues) return ["XXXX", name === "vendas" ? "Vendas" : "Recibos"];
                  return [formatCurrency(value), name === "vendas" ? "Vendas" : "Recibos"];
                }}
                contentStyle={!showValues ? { display: 'none' } : undefined}
              />
              <Bar 
                dataKey="vendas" 
                fill={showValues ? "#3b82f6" : "#cccccc"} 
                name="Vendas" 
              />
              <Bar 
                dataKey="recibos" 
                fill={showValues ? "#0ea5e9" : "#eeeeee"} 
                name="Recibos" 
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <SellerPerformanceChart sellerChartData={sellerChartData} showValues={showValues} />
      <SellerCombinedPerformanceChart 
        sellerMetrics={sellerMetrics} 
        showValues={showValues}
        selectedMonth={selectedMonth}
        isHistorical={showHistorical}
      />
      <SalesHistory sales={sales} showValues={showValues} />
    </div>
  );
};

export default SalesPerformance;
