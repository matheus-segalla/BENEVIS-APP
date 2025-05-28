
import React, { useState } from "react";
import Layout from "@/components/Layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDashboardData } from "@/hooks/dashboard/useDashboardData";
import ExecutiveDashboard from "@/components/dashboard/ExecutiveDashboard";
import ProductManagement from "@/components/dashboard/ProductManagement";
import CustomerInsights from "@/components/dashboard/CustomerInsights";
import DataVisibilityToggle from "@/components/dashboard/DataVisibilityToggle";
import { AnimatedContainer } from "@/components/ui/animated-container";
import type { PeriodMode } from "@/components/dashboard/PeriodRangeSelector";
import type { PeriodRangeConfig } from "@/hooks/dashboard/usePeriodRangeData";

const Index = () => {
  const [selectedTab, setSelectedTab] = useState("executive");
  const [showValues, setShowValues] = useState(false);
  
  // Estados para período personalizado
  const [periodMode, setPeriodMode] = useState<PeriodMode>('current');
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);

  // Configurar período baseado no modo selecionado
  const periodConfig: PeriodRangeConfig = {
    mode: periodMode,
    startDate: periodMode === 'custom' ? startDate : undefined,
    endDate: periodMode === 'custom' ? endDate : undefined
  };

  const dashboardData = useDashboardData(
    periodMode === 'current' ? selectedDate : undefined,
    periodConfig
  );

  const toggleValuesVisibility = () => {
    setShowValues(prev => !prev);
  };

  const handleDateChange = (date: Date | undefined) => {
    setSelectedDate(date);
    // Quando uma data específica é selecionada, voltar para modo atual
    if (date && periodMode === 'custom') {
      setPeriodMode('current');
      setStartDate(undefined);
      setEndDate(undefined);
    }
  };

  const handlePeriodModeChange = (mode: PeriodMode) => {
    setPeriodMode(mode);
    // Limpar data específica quando entrar em modo personalizado
    if (mode === 'custom') {
      setSelectedDate(undefined);
    } else {
      // Limpar período personalizado quando voltar para modo atual
      setStartDate(undefined);
      setEndDate(undefined);
    }
  };

  const handleStartDateChange = (date: Date | undefined) => {
    setStartDate(date);
  };

  const handleEndDateChange = (date: Date | undefined) => {
    setEndDate(date);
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
            <TabsList className="mb-6 w-full grid grid-cols-3 md:grid-cols-3 rounded-xl p-1 bg-muted/80">
              <TabsTrigger 
                value="executive"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Executivo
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
            </TabsList>
          </AnimatedContainer>

          <AnimatedContainer delay={200}>
            <TabsContent value="executive" className="space-y-6">
              <ExecutiveDashboard 
                dashboardData={dashboardData}
                showValues={showValues}
                periodMode={periodMode}
                onPeriodModeChange={handlePeriodModeChange}
                startDate={startDate}
                endDate={endDate}
                onStartDateChange={handleStartDateChange}
                onEndDateChange={handleEndDateChange}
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
