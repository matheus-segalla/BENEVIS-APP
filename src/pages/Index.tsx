
import React, { useState } from "react";
import Layout from "@/components/Layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDashboardData } from "@/hooks/dashboard/useDashboardData";
import ExecutiveDashboard from "@/components/dashboard/ExecutiveDashboard";
import FinancialAnalysis from "@/components/dashboard/FinancialAnalysis";
import ProductManagement from "@/components/dashboard/ProductManagement";
import CustomerInsights from "@/components/dashboard/CustomerInsights";
import SalesPerformance from "@/components/dashboard/SalesPerformance";
import DataVisibilityToggle from "@/components/dashboard/DataVisibilityToggle";
import { AnimatedContainer } from "@/components/ui/animated-container";

const Index = () => {
  const [selectedTab, setSelectedTab] = useState("executive");
  const [showValues, setShowValues] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const dashboardData = useDashboardData(selectedDate);

  const toggleValuesVisibility = () => {
    setShowValues(prev => !prev);
  };

  const handleDateChange = (date: Date | undefined) => {
    setSelectedDate(date);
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
          defaultValue="executive" 
          value={selectedTab} 
          onValueChange={setSelectedTab} 
          className="w-full"
        >
          <AnimatedContainer delay={100}>
            <TabsList className="mb-6 w-full grid grid-cols-5 md:grid-cols-5 rounded-xl p-1 bg-muted/80">
              <TabsTrigger 
                value="executive"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Executivo
              </TabsTrigger>
              <TabsTrigger 
                value="financial"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Financeiro
              </TabsTrigger>
              <TabsTrigger 
                value="products"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Produtos
              </TabsTrigger>
              <TabsTrigger 
                value="customers"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Clientes
              </TabsTrigger>
              <TabsTrigger 
                value="sales"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Vendas
              </TabsTrigger>
            </TabsList>
          </AnimatedContainer>

          <AnimatedContainer delay={200}>
            <TabsContent value="executive" className="space-y-6">
              <ExecutiveDashboard 
                dashboardData={dashboardData}
                showValues={showValues}
                selectedDate={selectedDate}
                onDateChange={handleDateChange}
              />
            </TabsContent>

            <TabsContent value="financial" className="space-y-6">
              <FinancialAnalysis 
                dashboardData={dashboardData}
                showValues={showValues}
                selectedDate={selectedDate}
                onDateChange={handleDateChange}
              />
            </TabsContent>

            <TabsContent value="products" className="space-y-6">
              <ProductManagement 
                dashboardData={dashboardData}
                showValues={showValues}
              />
            </TabsContent>

            <TabsContent value="customers" className="space-y-6">
              <CustomerInsights 
                dashboardData={dashboardData}
                showValues={showValues}
              />
            </TabsContent>

            <TabsContent value="sales" className="space-y-6">
              <SalesPerformance 
                dashboardData={dashboardData}
                showValues={showValues}
                selectedDate={selectedDate}
                onDateChange={handleDateChange}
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
