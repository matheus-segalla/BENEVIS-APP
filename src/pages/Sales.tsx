
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SalesForm } from "@/components/sales/SalesForm";
import { SalesList } from "@/components/sales/SalesList";
import ModernLayout from "@/components/ModernLayout";
import DataVisibilityToggle from "@/components/dashboard/DataVisibilityToggle";
import { TrendingUp } from "lucide-react";
import ColoredPageHeader from "@/components/shared/ColoredPageHeader";

export default function Sales() {
  const [refreshCounter, setRefreshCounter] = useState(0);
  const [showValues, setShowValues] = useState(false);
  
  // Função para incrementar o contador e forçar atualização da lista
  const handleSaleRegistered = () => {
    setRefreshCounter(prevCounter => prevCounter + 1);
  };

  return (
    <ModernLayout>
      <div className="space-y-6">
        <ColoredPageHeader
          title="Vendas"
          description="Registre e acompanhe as vendas da empresa"
          icon={TrendingUp}
          theme="sales"
        >
          <DataVisibilityToggle 
            isVisible={showValues} 
            onToggleVisibility={() => setShowValues(prev => !prev)} 
          />
        </ColoredPageHeader>

        <Card>
          <CardHeader>
            <CardTitle>Lançar Venda</CardTitle>
          </CardHeader>
          <CardContent>
            <SalesForm onSaleRegistered={handleSaleRegistered} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Vendas Lançadas</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <SalesList refreshTrigger={refreshCounter} showValues={showValues} />
          </CardContent>
        </Card>
      </div>
    </ModernLayout>
  );
}
