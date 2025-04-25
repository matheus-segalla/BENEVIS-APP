
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SalesForm } from "@/components/sales/SalesForm";
import { SalesList } from "@/components/sales/SalesList";
import Layout from "@/components/Layout";

export default function Sales() {
  return (
    <Layout>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Lançar Venda</CardTitle>
          </CardHeader>
          <CardContent>
            <SalesForm />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Vendas Lançadas</CardTitle>
          </CardHeader>
          <CardContent>
            <SalesList />
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
