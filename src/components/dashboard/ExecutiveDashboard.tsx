
import React, { useState } from "react";
import { useMonthlyData } from "@/hooks/dashboard/useMonthlyData";
import { Separator } from "@/components/ui/separator";
import DashboardFooter from "./DashboardFooter";
import MetricsSection from "./sections/MetricsSection";
import ChartSection from "./sections/ChartSection";
import AlertsSection from "./sections/AlertsSection";

interface ExecutiveDashboardProps {
  dashboardData: any;
  showValues: boolean;
}

const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({ 
  dashboardData,
  showValues
}) => {
  // Inicializar com o mês atual
  const [selectedMonth, setSelectedMonth] = useState<Date | undefined>(new Date());
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [showHistorical, setShowHistorical] = useState(false);

  const { 
    reportPeriod,
    setReportPeriod,
    reportData,
    totalOutstanding,
    overdueAccounts,
    currentDate,
    lowStockProducts,
    sales,
    orders,
    receipts,
    isCustomPeriod,
    hasValidRange
  } = dashboardData;

  // Usar dados mensais com a lógica atualizada
  const { sellerMetrics } = useMonthlyData(
    sales,
    orders, 
    receipts,
    showHistorical ? undefined : selectedMonth,
    selectedYear
  );

  const handleMonthChange = (month: Date | undefined) => {
    setSelectedMonth(month);
    setShowHistorical(false);
    
    // Atualizar o ano se o mês selecionado for de um ano diferente
    if (month) {
      setSelectedYear(month.getFullYear());
    }
  };

  const handleYearChange = (year: number) => {
    setSelectedYear(year);
    
    // Se há um mês selecionado, manter o mesmo mês no novo ano
    if (selectedMonth && !showHistorical) {
      const newDate = new Date(year, selectedMonth.getMonth(), 1);
      setSelectedMonth(newDate);
    }
  };

  const handleShowHistorical = () => {
    setShowHistorical(true);
    setSelectedMonth(undefined);
  };

  const handleBackToCurrentMonth = () => {
    const currentDate = new Date();
    setSelectedMonth(currentDate);
    setSelectedYear(currentDate.getFullYear());
    setShowHistorical(false);
  };

  return (
    <div className="space-y-8">
      {/* ========== SEÇÃO DOS CARDS ========== */}
      <MetricsSection 
        reportPeriod={reportPeriod}
        setReportPeriod={setReportPeriod}
        reportData={reportData}
        totalOutstanding={totalOutstanding}
        overdueAccounts={overdueAccounts}
        showValues={showValues}
        isCustomPeriod={isCustomPeriod}
        hasValidRange={hasValidRange}
      />

      {/* Separador Visual */}
      <div className="flex items-center gap-4">
        <Separator className="flex-1" />
        <span className="text-sm text-muted-foreground font-medium">GRÁFICOS E ANÁLISES</span>
        <Separator className="flex-1" />
      </div>

      {/* ========== SEÇÃO DO GRÁFICO ========== */}
      <ChartSection 
        selectedMonth={selectedMonth}
        onMonthChange={handleMonthChange}
        selectedYear={selectedYear}
        onYearChange={handleYearChange}
        showHistorical={showHistorical}
        onShowHistorical={handleShowHistorical}
        onBackToCurrentMonth={handleBackToCurrentMonth}
        sellerMetrics={sellerMetrics}
        showValues={showValues}
      />

      <AlertsSection 
        lowStockProducts={lowStockProducts}
        overdueAccounts={overdueAccounts}
        showValues={showValues}
      />

      {/* Date Display Footer */}
      <DashboardFooter currentDate={currentDate} />
    </div>
  );
};

export default ExecutiveDashboard;
