
import React, { useState } from "react";
import Layout from "@/components/Layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDashboardData } from "@/hooks/dashboard/useDashboardData";
import DashboardOverview from "@/components/dashboard/DashboardOverview";
import DashboardSales from "@/components/dashboard/DashboardSales";
import DashboardOrders from "@/components/dashboard/DashboardOrders";
import CombinedStatsSection from "@/components/dashboard/CombinedStatsSection";
import DataVisibilityToggle from "@/components/dashboard/DataVisibilityToggle";

const Index = () => {
  const [selectedTab, setSelectedTab] = useState("overview");
  const [showValues, setShowValues] = useState(false);
  const dashboardData = useDashboardData();
  
  const {
    products,
    customers,
    accounts,
    orders,
    sales,
    isLoading,
    totalOutstanding,
    totalSales,
    totalOrders,
    combinedTotal,
    dailyMetrics,
    weeklyMetrics,
    monthlyMetrics,
    sellerChartData,
    reportData,
    reportPeriod,
    setReportPeriod
  } = dashboardData;

  const toggleValuesVisibility = () => {
    setShowValues(prev => !prev);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
          <div>
            <h1 className="text-3xl font-bold mb-2">Painel de Controle</h1>
            <p className="text-muted-foreground">
              Bem-vindo ao seu sistema de gerenciamento de materiais de construção BENEVIS
            </p>
          </div>
          <DataVisibilityToggle 
            isVisible={showValues} 
            onToggleVisibility={toggleValuesVisibility} 
          />
        </div>

        <Tabs defaultValue="overview" value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          <TabsList className="mb-6 w-full grid grid-cols-4 md:grid-cols-4 border-2 border-border">
            <TabsTrigger value="overview" className="text-sm md:text-base py-2 w-full">Visão Geral</TabsTrigger>
            <TabsTrigger value="sales" className="text-sm md:text-base py-2 w-full">Vendas</TabsTrigger>
            <TabsTrigger value="orders" className="text-sm md:text-base py-2 w-full">Pedidos</TabsTrigger>
            <TabsTrigger value="combined" className="text-sm md:text-base py-2 w-full">Total Geral</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <DashboardOverview 
              products={products}
              customers={customers}
              totalOutstanding={totalOutstanding}
              monthlyMetrics={monthlyMetrics}
              reportData={reportData}
              reportPeriod={reportPeriod}
              setReportPeriod={setReportPeriod}
              showValues={showValues}
            />
          </TabsContent>

          <TabsContent value="sales" className="space-y-6">
            <DashboardSales 
              totalSales={totalSales}
              dailyMetrics={dailyMetrics}
              weeklyMetrics={weeklyMetrics}
              monthlyMetrics={monthlyMetrics}
              sales={sales}
              sellerChartData={sellerChartData}
              showValues={showValues}
            />
          </TabsContent>

          <TabsContent value="orders" className="space-y-6">
            <DashboardOrders 
              orders={orders}
              totalOrders={totalOrders}
              reportData={reportData}
              reportPeriod={reportPeriod}
              setReportPeriod={setReportPeriod}
              showValues={showValues}
            />
          </TabsContent>

          <TabsContent value="combined" className="space-y-6">
            <CombinedStatsSection 
              totalSales={totalSales}
              totalOrders={totalOrders}
              combinedTotal={combinedTotal}
              products={products}
              customers={customers}
              totalOutstanding={totalOutstanding}
              showValues={showValues}
            />
          </TabsContent>
        </Tabs>

        <div className="text-center text-sm text-muted-foreground">
          Sistema de Gerenciamento BENEVIS © 2024
        </div>
      </div>
    </Layout>
  );
};

export default Index;
