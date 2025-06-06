
import React, { Suspense, lazy, useState } from "react";
import { ShoppingCart, Activity, DollarSign, CreditCard, Receipt, BarChart3, PieChart } from "lucide-react";
import DashboardHeader from "./DashboardHeader";
import DashboardStatCard from "./DashboardStatCard";
import DashboardAlertSection from "./DashboardAlertSection";
import DashboardFooter from "./DashboardFooter";
import ConsolidatedMonthSelector from "./ConsolidatedMonthSelector";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useMonthlyData } from "@/hooks/dashboard/useMonthlyData";
import { Separator } from "@/components/ui/separator";

// Lazy load do componente de gráfico pesado
const SellerCombinedPerformanceChart = lazy(() => import("./SellerCombinedPerformanceChart"));

interface LazyExecutiveDashboardProps {
  dashboardData: any;
  showValues: boolean;
}

const LazyExecutiveDashboard: React.FC<LazyExecutiveDashboardProps> = React.memo(({ 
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
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <PieChart className="h-6 w-6 text-blue-600" />
          <div>
            <h3 className="text-xl font-semibold text-blue-900">Métricas Gerais do Sistema</h3>
            <p className="text-sm text-blue-700">Os controles abaixo afetam apenas os cards de métricas</p>
          </div>
        </div>

        {/* Dashboard Header - Controles dos Cards (sem seletor de mês) */}
        <DashboardHeader 
          title=""
          reportPeriod={reportPeriod}
          setReportPeriod={setReportPeriod}
        />

        {/* Mostrar aviso se período personalizado não é válido */}
        {isCustomPeriod && !hasValidRange && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
            <p className="text-yellow-800 text-sm">
              Selecione as datas inicial e final para o período personalizado
            </p>
          </div>
        )}

        {/* Card Grid Layout */}
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-5 mt-6">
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
      </div>

      {/* Separador Visual */}
      <div className="flex items-center gap-4">
        <Separator className="flex-1" />
        <span className="text-sm text-muted-foreground font-medium">GRÁFICOS E ANÁLISES</span>
        <Separator className="flex-1" />
      </div>

      {/* ========== SEÇÃO DO GRÁFICO ========== */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <BarChart3 className="h-6 w-6 text-green-600" />
          <div>
            <h3 className="text-xl font-semibold text-green-900">Análise de Desempenho por Vendedor</h3>
            <p className="text-sm text-green-700">Os controles abaixo afetam apenas os gráficos de vendedores</p>
          </div>
        </div>

        {/* Seletor consolidado de período - Controles do Gráfico */}
        <ConsolidatedMonthSelector 
          selectedMonth={selectedMonth}
          onMonthChange={handleMonthChange}
          selectedYear={selectedYear}
          onYearChange={handleYearChange}
          showHistorical={showHistorical}
          onShowHistorical={handleShowHistorical}
          onBackToCurrentMonth={handleBackToCurrentMonth}
        />

        {/* Combined Seller Performance Chart com Lazy Loading */}
        <div className="mt-6">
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
        </div>
      </div>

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
