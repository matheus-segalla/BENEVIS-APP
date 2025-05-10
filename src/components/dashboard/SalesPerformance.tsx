
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import TimeframeSelector from "./TimeframeSelector";
import SellerPerformanceChart from "./SellerPerformanceChart";
import SalesHistory from "./SalesHistory";
import { formatCurrency } from "@/lib/format";
import DashboardDateSelector from "./DateSelector";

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
  const {
    reportPeriod,
    setReportPeriod,
    totalSales,
    dailyMetrics,
    weeklyMetrics,
    monthlyMetrics,
    sales,
    sellerChartData
  } = dashboardData;

  // Create time-based comparison data
  const timeComparisonData = [
    { name: "Diário", valor: dailyMetrics.value },
    { name: "Semanal", valor: weeklyMetrics.value },
    { name: "Mensal", valor: monthlyMetrics.value },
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
          <CardTitle>Comparativo de Vendas por Período</CardTitle>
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
                formatter={(value: any) => {
                  if (!showValues) return ["XXXX", "Valor"];
                  return [formatCurrency(value), "Valor"];
                }}
                contentStyle={!showValues ? { display: 'none' } : undefined}
              />
              <Bar 
                dataKey="valor" 
                fill={showValues ? "#3b82f6" : "#cccccc"} 
                name="Valor em Vendas" 
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <SellerPerformanceChart sellerChartData={sellerChartData} showValues={showValues} />
      <SalesHistory sales={sales} showValues={showValues} />
    </div>
  );
};

export default SalesPerformance;
