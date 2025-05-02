
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SalesForm } from "@/components/sales/SalesForm";
import { SalesList } from "@/components/sales/SalesList";
import Layout from "@/components/Layout";

export default function Sales() {
  const [refreshCounter, setRefreshCounter] = useState(0);
  
  // Função para incrementar o contador e forçar atualização da lista
  const handleSaleRegistered = () => {
    setRefreshCounter(prevCounter => prevCounter + 1);
  };

  return (
    <Layout>
      <div className="space-y-6">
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
            <SalesList refreshTrigger={refreshCounter} />
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
