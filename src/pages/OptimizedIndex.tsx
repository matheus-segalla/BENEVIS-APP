
import React, { useState, Suspense, lazy } from "react";
import ModernLayout from "@/components/ModernLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useOptimizedDashboardData } from "@/hooks/dashboard/useOptimizedDashboardData";
import DataVisibilityToggle from "@/components/dashboard/DataVisibilityToggle";
import { AnimatedContainer } from "@/components/ui/animated-container";
import { SkeletonDashboard } from "@/components/ui/SkeletonCard";
import type { PeriodMode } from "@/components/dashboard/PeriodRangeSelector";
import type { PeriodRangeConfig } from "@/hooks/dashboard/usePeriodRangeData";

// Lazy load dos componentes de dashboard para melhor performance
const LazyExecutiveDashboard = lazy(() => import("@/components/dashboard/LazyExecutiveDashboard"));
const ProductManagement = lazy(() => import("@/components/dashboard/ProductManagement"));
const CustomerInsights = lazy(() => import("@/components/dashboard/CustomerInsights"));

const OptimizedIndex = React.memo(() => {
  const [selectedTab, setSelectedTab] = useState("executive");
  const [showValues, setShowValues] = useState(false);
  
  // Estados para período personalizado
  const [periodMode, setPeriodMode] = useState<PeriodMode>('current');
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);

  // Configurar período baseado no modo selecionado
  const periodConfig: PeriodRangeConfig = React.useMemo(() => ({
    mode: periodMode,
    startDate: periodMode === 'custom' ? startDate : undefined,
    endDate: periodMode === 'custom' ? endDate : undefined
  }), [periodMode, startDate, endDate]);

  const dashboardData = useOptimizedDashboardData(
    periodMode === 'current' ? selectedDate : undefined,
    periodConfig
  );

  const toggleValuesVisibility = React.useCallback(() => {
    setShowValues(prev => !prev);
  }, []);

  const handleDateChange = React.useCallback((date: Date | undefined) => {
    setSelectedDate(date);
    // Quando uma data específica é selecionada, voltar para modo atual
    if (date && periodMode === 'custom') {
      setPeriodMode('current');
      setStartDate(undefined);
      setEndDate(undefined);
    }
  }, [periodMode]);

  const handlePeriodModeChange = React.useCallback((mode: PeriodMode) => {
    setPeriodMode(mode);
    // Limpar data específica quando entrar em modo personalizado
    if (mode === 'custom') {
      setSelectedDate(undefined);
    } else {
      // Limpar período personalizado quando voltar para modo atual
      setStartDate(undefined);
      setEndDate(undefined);
    }
  }, []);

  const handleStartDateChange = React.useCallback((date: Date | undefined) => {
    setStartDate(date);
  }, []);

  const handleEndDateChange = React.useCallback((date: Date | undefined) => {
    setEndDate(date);
  }, []);

  return (
    <ModernLayout>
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
              <Suspense fallback={<SkeletonDashboard />}>
                <LazyExecutiveDashboard 
                  dashboardData={dashboardData}
                  showValues={showValues}
                  periodMode={periodMode}
                  onPeriodModeChange={handlePeriodModeChange}
                  startDate={startDate}
                  endDate={endDate}
                  onStartDateChange={handleStartDateChange}
                  onEndDateChange={handleEndDateChange}
                />
              </Suspense>
            </TabsContent>

            <TabsContent value="products" className="space-y-6">
              <Suspense fallback={<SkeletonDashboard />}>
                <ProductManagement 
                  dashboardData={dashboardData}
                  showValues={showValues}
                />
              </Suspense>
            </TabsContent>

            <TabsContent value="customers" className="space-y-6">
              <Suspense fallback={<SkeletonDashboard />}>
                <CustomerInsights 
                  dashboardData={dashboardData}
                  showValues={showValues}
                />
              </Suspense>
            </TabsContent>
          </AnimatedContainer>
        </Tabs>

        <AnimatedContainer delay={300}>
          <div className="text-center text-sm text-muted-foreground pt-4 border-t">
            Sistema de Gerenciamento BENEVIS © {new Date().getFullYear()}
          </div>
        </AnimatedContainer>
      </div>
    </ModernLayout>
  );
});

OptimizedIndex.displayName = "OptimizedIndex";

export default OptimizedIndex;
