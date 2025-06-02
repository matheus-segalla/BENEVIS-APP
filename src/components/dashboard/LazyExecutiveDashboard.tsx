
import React, { Suspense, lazy, useState } from "react";
import { ShoppingCart, Activity, DollarSign, CreditCard, Receipt } from "lucide-react";
import DashboardHeader, { MonthSelectionSection } from "./DashboardHeader";
import DashboardStatCard from "./DashboardStatCard";
import DashboardAlertSection from "./DashboardAlertSection";
import DashboardFooter from "./DashboardFooter";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { useMonthlyData } from "@/hooks/dashboard/useMonthlyData";
import type { PeriodMode } from "./PeriodRangeSelector";

// Lazy load do componente de gráfico pesado
const SellerCombinedPerformanceChart = lazy(() => import("./SellerCombinedPerformanceChart"));

interface LazyExecutiveDashboardProps {
  dashboardData: any;
  showValues: boolean;
  periodMode: PeriodMode;
  onPeriodModeChange: (mode: PeriodMode) => void;
  startDate?: Date;
  endDate?: Date;
  onStartDateChange: (date: Date | undefined) => void;
  onEndDateChange: (date: Date | undefined) => void;
}

const LazyExecutiveDashboard: React.FC<LazyExecutiveDashboardProps> = React.memo(({ 
  dashboardData,
  showValues,
  periodMode,
  onPeriodModeChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange
}) => {
  // Inicializar com o mês atual
  const [selectedMonth, setSelectedMonth] = useState<Date | undefined>(new Date());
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
    showHistorical ? undefined : selectedMonth
  );

  const handleMonthChange = (month: Date | undefined) => {
    setSelectedMonth(month);
    setShowHistorical(false);
  };

  const handleShowHistorical = () => {
    setShowHistorical(true);
    setSelectedMonth(undefined);
  };

  const handleBackToCurrentMonth = () => {
    setSelectedMonth(new Date());
    setShowHistorical(false);
  };

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <DashboardHeader 
        title="Visão Geral Executiva"
        reportPeriod={reportPeriod}
        setReportPeriod={setReportPeriod}
        periodMode={periodMode}
        onPeriodModeChange={onPeriodModeChange}
        startDate={startDate}
        endDate={endDate}
        onStartDateChange={onStartDateChange}
        onEndDateChange={onEndDateChange}
      />

      {/* Mostrar aviso se período personalizado não é válido */}
      {isCustomPeriod && !hasValidRange && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800 text-sm">
            {startDate && endDate && startDate > endDate 
              ? "A data inicial deve ser anterior à data final"
              : "Selecione as datas inicial e final para o período personalizado"
            }
          </p>
        </div>
      )}

      {/* Card Grid Layout */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-5">
        {/* Total de Vendas Card - Verde claro */}
        <DashboardStatCard 
          title="Total de Vendas"
          value={reportData.sales.value}
          count={reportData.sales.count}
          countLabel="vendas"
          icon={<ShoppingCart className="h-4 w-4" />}
          showValues={showValues}
          cardColor="bg-green-50 border-green-200"
        />

        {/* Total de Pedidos Card - Azul claro */}
        <DashboardStatCard 
          title="Total de Pedidos"
          value={reportData.orders.value}
          count={reportData.orders.count}
          countLabel="pedidos"
          icon={<Activity className="h-4 w-4" />}
          showValues={showValues}
          cardColor="bg-blue-50 border-blue-200"
        />

        {/* Total de Recibos Card - Laranja claro */}
        <DashboardStatCard 
          title="Total de Recibos"
          value={reportData.receipts.value}
          count={reportData.receipts.count}
          countLabel="recibos"
          icon={<Receipt className="h-4 w-4" />}
          showValues={showValues}
          cardColor="bg-orange-50 border-orange-200"
        />

        {/* Movimentação Total Card */}
        <DashboardStatCard 
          title="Movimentação Total"
          value={reportData.combined}
          count={reportData.sales.count + reportData.orders.count + reportData.receipts.count}
          countLabel="transações"
          icon={<DollarSign className="h-4 w-4" />}
          showValues={showValues}
        />

        {/* Contas a Receber Card - Vermelho claro */}
        <DashboardStatCard 
          title="Contas a Receber"
          value={totalOutstanding}
          count={overdueAccounts.length}
          countLabel="contas em aberto"
          icon={<CreditCard className="h-4 w-4" />}
          showValues={showValues}
          cardColor="bg-red-50 border-red-200"
        />
      </div>

      {/* Controles do Gráfico de Vendedores */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <h3 className="text-lg font-semibold">Análise de Desempenho por Vendedor</h3>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={!showHistorical ? 'default' : 'outline'}
            size="sm"
            onClick={handleBackToCurrentMonth}
          >
            Mês Atual
          </Button>
          <Button
            variant={showHistorical ? 'default' : 'outline'}
            size="sm"
            onClick={handleShowHistorical}
          >
            Total Histórico
          </Button>
        </div>
      </div>

      {/* Seleção de Mês - Movido para aqui */}
      <MonthSelectionSection 
        selectedMonth={selectedMonth}
        onMonthChange={handleMonthChange}
      />

      {/* Combined Seller Performance Chart com Lazy Loading */}
      <Suspense fallback={
        <div className="flex justify-center items-center p-8 bg-gray-50 rounded-lg">
          <LoadingSpinner size={32} />
          <span className="ml-2 text-gray-600">Carregando gráfico...</span>
        </div>
      }>
        <SellerCombinedPerformanceChart 
          sellerMetrics={sellerMetrics}
          showValues={showValues}
          selectedMonth={selectedMonth}
          isHistorical={showHistorical}
        />
      </Suspense>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Stock Alerts */}
        <DashboardAlertSection 
          title="Alertas de Estoque Baixo"
          items={lowStockProducts}
          emptyMessage="Não há produtos com estoque baixo"
          valueLabel="Estoque baixo"
          iconColor="text-amber-500"
        />

        {/* Accounts Receivable Alerts */}
        <DashboardAlertSection 
          title="Contas a Receber Próximas"
          items={overdueAccounts}
          emptyMessage="Não há contas a receber pendentes"
          showValues={showValues}
          valueField="balance"
          valueLabel="text-red-500"
          iconColor="text-red-500"
        />
      </div>

      {/* Date Display Footer */}
      <DashboardFooter currentDate={currentDate} />
    </div>
  );
});

LazyExecutiveDashboard.displayName = "LazyExecutiveDashboard";

export default LazyExecutiveDashboard;
