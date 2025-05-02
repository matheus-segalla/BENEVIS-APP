
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SalesForm } from "@/components/sales/SalesForm";
import { SalesList } from "@/components/sales/SalesList";
import Layout from "@/components/Layout";
import DataVisibilityToggle from "@/components/dashboard/DataVisibilityToggle";

export default function Sales() {
  const [refreshCounter, setRefreshCounter] = useState(0);
  const [showValues, setShowValues] = useState(false);
  
  // Função para incrementar o contador e forçar atualização da lista
  const handleSaleRegistered = () => {
    setRefreshCounter(prevCounter => prevCounter + 1);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4">
          <h1 className="text-3xl font-bold">Vendas</h1>
          <DataVisibilityToggle 
            isVisible={showValues} 
            onToggleVisibility={() => setShowValues(prev => !prev)} 
          />
        </div>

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
    </Layout>
  );
}
