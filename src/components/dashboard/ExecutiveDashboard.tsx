
import React, { useState } from "react";
import { ShoppingCart, Activity, DollarSign, CreditCard, Receipt } from "lucide-react";
import DashboardHeader from "./DashboardHeader";
import DashboardStatCard from "./DashboardStatCard";
import DashboardAlertSection from "./DashboardAlertSection";
import DashboardFooter from "./DashboardFooter";
import SellerCombinedPerformanceChart from "./SellerCombinedPerformanceChart";

interface ExecutiveDashboardProps {
  dashboardData: any;
  showValues: boolean;
  selectedDate?: Date;
  onDateChange: (date: Date | undefined) => void;
}

const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({ 
  dashboardData,
  showValues,
  selectedDate,
  onDateChange
}) => {
  // If dashboardData is not available yet, render a loading state
  if (!dashboardData) {
    return <div className="p-8 text-center">Carregando dados do dashboard...</div>;
  }

  const { 
    reportPeriod,
    setReportPeriod,
    reportData,
    totalOutstanding,
    overdueAccounts,
    currentDate,
    lowStockProducts,
    sellerCombinedChartData
  } = dashboardData;

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <DashboardHeader 
        title="Visão Geral Executiva"
        reportPeriod={reportPeriod}
        setReportPeriod={setReportPeriod}
        selectedDate={selectedDate}
        onDateChange={onDateChange}
      />

      {/* Card Grid Layout */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-5">
        {/* Total de Vendas Card */}
        <DashboardStatCard 
          title="Total de Vendas"
          value={reportData?.sales?.value || 0}
          count={reportData?.sales?.count || 0}
          countLabel="vendas"
          icon={<ShoppingCart className="h-4 w-4" />}
          showValues={showValues}
        />

        {/* Total de Pedidos Card */}
        <DashboardStatCard 
          title="Total de Pedidos"
          value={reportData?.orders?.value || 0}
          count={reportData?.orders?.count || 0}
          countLabel="pedidos"
          icon={<Activity className="h-4 w-4" />}
          showValues={showValues}
        />

        {/* Total de Recibos Card */}
        <DashboardStatCard 
          title="Total de Recibos"
          value={reportData?.receipts?.value || 0}
          count={reportData?.receipts?.count || 0}
          countLabel="recibos"
          icon={<Receipt className="h-4 w-4" />}
          showValues={showValues}
        />

        {/* Movimentação Total Card */}
        <DashboardStatCard 
          title="Movimentação Total"
          value={reportData?.combined || 0}
          count={(reportData?.sales?.count || 0) + (reportData?.orders?.count || 0) + (reportData?.receipts?.count || 0)}
          countLabel="transações"
          icon={<DollarSign className="h-4 w-4" />}
          showValues={showValues}
        />

        {/* Contas a Receber Card */}
        <DashboardStatCard 
          title="Contas a Receber"
          value={totalOutstanding || 0}
          count={overdueAccounts?.length || 0}
          countLabel="contas em atraso"
          icon={<CreditCard className="h-4 w-4" />}
          showValues={showValues}
        />
      </div>

      {/* Combined Seller Performance Chart */}
      <SellerCombinedPerformanceChart 
        sellerCombinedChartData={sellerCombinedChartData || []}
        showValues={showValues} 
      />

      <div className="grid gap-4 md:grid-cols-2">
        {/* Stock Alerts */}
        <DashboardAlertSection 
          title="Alertas de Estoque Baixo"
          items={lowStockProducts || []}
          emptyMessage="Não há produtos com estoque baixo"
          valueLabel="Estoque baixo"
          iconColor="text-amber-500"
        />

        {/* Accounts Receivable Alerts */}
        <DashboardAlertSection 
          title="Contas a Receber Próximas"
          items={overdueAccounts || []}
          emptyMessage="Não há contas a receber pendentes"
          showValues={showValues}
          valueField="balance"
          valueLabel="text-red-500"
          iconColor="text-red-500"
        />
      </div>

      {/* Date Display Footer */}
      <DashboardFooter currentDate={currentDate || new Date()} />
    </div>
  );
};

export default ExecutiveDashboard;
