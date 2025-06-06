
import React from "react";
import { ShoppingCart, Activity, DollarSign, CreditCard, Receipt, PieChart } from "lucide-react";
import DashboardHeader from "../DashboardHeader";
import DashboardStatCard from "../DashboardStatCard";

interface MetricsSectionProps {
  reportPeriod: 'daily' | 'weekly' | 'monthly';
  setReportPeriod: (period: 'daily' | 'weekly' | 'monthly') => void;
  reportData: {
    sales: { value: number; count: number };
    orders: { value: number; count: number };
    receipts: { value: number; count: number };
    combined: number;
  };
  totalOutstanding: number;
  overdueAccounts: any[];
  showValues: boolean;
  isCustomPeriod: boolean;
  hasValidRange: boolean;
}

const MetricsSection: React.FC<MetricsSectionProps> = ({
  reportPeriod,
  setReportPeriod,
  reportData,
  totalOutstanding,
  overdueAccounts,
  showValues,
  isCustomPeriod,
  hasValidRange
}) => {
  return (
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
  );
};

export default MetricsSection;
