
import React from "react";
import { ShoppingCart, Activity, DollarSign, CreditCard, Receipt } from "lucide-react";
import DashboardAlertSection from "./DashboardAlertSection";
import DashboardFooter from "./DashboardFooter";
import SellerCombinedPerformanceChart from "./SellerCombinedPerformanceChart";
import AdvancedPeriodSelector from "./AdvancedPeriodSelector";
import ComparisonStatCard from "./ComparisonStatCard";
import TimeframeSelector from "./TimeframeSelector";

interface ExecutiveDashboardProps {
  dashboardData: any;
  showValues: boolean;
}

const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({ 
  dashboardData,
  showValues
}) => {
  const { 
    periodData,
    overdueAccounts,
    currentDate,
    lowStockProducts,
    sellerCombinedChartData,
    periodType,
    setPeriodType,
    specificMonth,
    setSpecificMonth,
    timeframe,
    setTimeframe,
    showComparison,
    setShowComparison,
    handlePreviousPeriod,
    handleNextPeriod,
    totalOutstanding
  } = dashboardData;

  return (
    <div className="space-y-6">
      {/* Advanced Period Selector */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h2 className="text-2xl font-semibold">Visão Geral Executiva</h2>
          <TimeframeSelector 
            reportPeriod={timeframe}
            setReportPeriod={setTimeframe}
            activePeriod={timeframe}
            onPeriodChange={setTimeframe}
          />
        </div>
        
        <AdvancedPeriodSelector
          selectedPeriod={periodType}
          onPeriodChange={setPeriodType}
          selectedMonth={specificMonth}
          onMonthChange={setSpecificMonth}
          onPreviousPeriod={handlePreviousPeriod}
          onNextPeriod={handleNextPeriod}
          showComparison={showComparison}
          onToggleComparison={setShowComparison}
        />
      </div>

      {/* Card Grid Layout with Comparison */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-5">
        {/* Total de Vendas Card - Verde claro */}
        <ComparisonStatCard 
          title="Total de Vendas"
          value={periodData.currentMetrics.sales.value}
          count={periodData.currentMetrics.sales.count}
          countLabel="vendas"
          icon={<ShoppingCart className="h-4 w-4" />}
          showValues={showValues}
          cardColor="bg-green-50 border-green-200"
          previousValue={periodData.previousMetrics?.sales.value}
          previousCount={periodData.previousMetrics?.sales.count}
          variation={periodData.variations?.sales.value}
          showComparison={showComparison}
        />

        {/* Total de Pedidos Card - Azul claro */}
        <ComparisonStatCard 
          title="Total de Pedidos"
          value={periodData.currentMetrics.orders.value}
          count={periodData.currentMetrics.orders.count}
          countLabel="pedidos"
          icon={<Activity className="h-4 w-4" />}
          showValues={showValues}
          cardColor="bg-blue-50 border-blue-200"
          previousValue={periodData.previousMetrics?.orders.value}
          previousCount={periodData.previousMetrics?.orders.count}
          variation={periodData.variations?.orders.value}
          showComparison={showComparison}
        />

        {/* Total de Recibos Card - Laranja claro */}
        <ComparisonStatCard 
          title="Total de Recibos"
          value={periodData.currentMetrics.receipts.value}
          count={periodData.currentMetrics.receipts.count}
          countLabel="recibos"
          icon={<Receipt className="h-4 w-4" />}
          showValues={showValues}
          cardColor="bg-orange-50 border-orange-200"
          previousValue={periodData.previousMetrics?.receipts.value}
          previousCount={periodData.previousMetrics?.receipts.count}
          variation={periodData.variations?.receipts.value}
          showComparison={showComparison}
        />

        {/* Movimentação Total Card */}
        <ComparisonStatCard 
          title="Movimentação Total"
          value={periodData.combinedCurrent}
          count={periodData.currentMetrics.sales.count + periodData.currentMetrics.orders.count + periodData.currentMetrics.receipts.count}
          countLabel="transações"
          icon={<DollarSign className="h-4 w-4" />}
          showValues={showValues}
          previousValue={periodData.combinedPrevious}
          variation={periodData.combinedVariation}
          showComparison={showComparison}
        />

        {/* Contas a Receber Card - Vermelho claro */}
        <ComparisonStatCard 
          title="Contas a Receber"
          value={totalOutstanding}
          count={overdueAccounts.length}
          countLabel="contas em aberto"
          icon={<CreditCard className="h-4 w-4" />}
          showValues={showValues}
          cardColor="bg-red-50 border-red-200"
        />
      </div>

      {/* Combined Seller Performance Chart */}
      <SellerCombinedPerformanceChart 
        sellerCombinedChartData={sellerCombinedChartData}
        showValues={showValues} 
      />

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
};

export default ExecutiveDashboard;
