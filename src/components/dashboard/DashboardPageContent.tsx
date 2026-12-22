import React, { useState } from "react";
import ModernLayout from "@/components/ModernLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDashboardData } from "@/hooks/dashboard/useDashboardData";
import ExecutiveDashboard from "@/components/dashboard/ExecutiveDashboard";
import ProductManagement from "@/components/dashboard/ProductManagement";
import CustomerInsights from "@/components/dashboard/CustomerInsights";
import DataVisibilityToggle from "@/components/dashboard/DataVisibilityToggle";
import { AnimatedContainer } from "@/components/ui/animated-container";
import type { PeriodRangeConfig } from "@/hooks/dashboard/usePeriodRangeData";
import { Home as HomeIcon } from "lucide-react";
import ColoredPageHeader from "@/components/shared/ColoredPageHeader";
import { COMPANY_INFO } from "@/constants/business";

const DEFAULT_PERIOD_CONFIG: PeriodRangeConfig = {
  mode: "current",
};

const DashboardPageContent: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState("executive");
  const [showValues, setShowValues] = useState(false);

  const dashboardData = useDashboardData(undefined, DEFAULT_PERIOD_CONFIG);

  return (
    <ModernLayout>
      <div className="space-y-8" id="full-dashboard">
        <ColoredPageHeader
          title="Painel de Controle"
          description={`Bem-vindo ao seu sistema de gerenciamento de materiais de construção ${COMPANY_INFO.shortName}`}
          icon={HomeIcon}
          theme="dashboard"
        >
          <DataVisibilityToggle
            isVisible={showValues}
            onToggleVisibility={() => setShowValues((prev) => !prev)}
          />
        </ColoredPageHeader>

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
            Sistema de Gerenciamento {COMPANY_INFO.shortName} © {new Date().getFullYear()}
          </div>
        </AnimatedContainer>
      </div>
    </ModernLayout>
  );
};

export default DashboardPageContent;
