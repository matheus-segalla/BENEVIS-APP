
import React, { useState } from "react";
import Layout from "@/components/Layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDashboardData } from "@/hooks/dashboard/useDashboardData";
import DashboardOverview from "@/components/dashboard/DashboardOverview";
import DashboardSales from "@/components/dashboard/DashboardSales";
import DashboardOrders from "@/components/dashboard/DashboardOrders";
import CombinedStatsSection from "@/components/dashboard/CombinedStatsSection";
import DataVisibilityToggle from "@/components/dashboard/DataVisibilityToggle";
import { AnimatedContainer } from "@/components/ui/animated-container";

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
      <div className="space-y-8">
        <AnimatedContainer>
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-6">
            <div>
              <h1 className="text-4xl font-bold mb-2 text-primary">Painel de Controle</h1>
              <p className="text-muted-foreground">
                Bem-vindo ao seu sistema de gerenciamento de materiais de construção BENEVIS
              </p>
            </div>
            <DataVisibilityToggle 
              isVisible={showValues} 
              onToggleVisibility={toggleValuesVisibility} 
            />
          </div>
        </AnimatedContainer>

        <Tabs 
          defaultValue="overview" 
          value={selectedTab} 
          onValueChange={setSelectedTab} 
          className="w-full"
        >
          <AnimatedContainer delay={100}>
            <TabsList className="mb-6 w-full grid grid-cols-4 md:grid-cols-4 rounded-xl p-1 bg-muted/80">
              <TabsTrigger 
                value="overview"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Visão Geral
              </TabsTrigger>
              <TabsTrigger 
                value="sales"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Vendas
              </TabsTrigger>
              <TabsTrigger 
                value="orders"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Pedidos
              </TabsTrigger>
              <TabsTrigger 
                value="combined"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Total Geral
              </TabsTrigger>
            </TabsList>
          </AnimatedContainer>

          <AnimatedContainer delay={200}>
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
          </AnimatedContainer>
        </Tabs>

        <AnimatedContainer delay={300}>
          <div className="text-center text-sm text-muted-foreground pt-4 border-t">
            Sistema de Gerenciamento BENEVIS © {new Date().getFullYear()}
          </div>
        </AnimatedContainer>
      </div>
    </Layout>
  );
};

export default Index;
