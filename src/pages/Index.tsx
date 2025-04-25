
import React from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useData } from "@/context/DataContext";
import { formatCurrency } from "@/lib/format";
import { Link } from "react-router-dom";

const Index = () => {
  const { products, customers, accounts } = useData();
  
  // Calculate total outstanding balance
  const totalOutstanding = accounts.reduce((total, account) => total + account.balance, 0);

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Painel de Controle</h1>
          <p className="text-muted-foreground">
            Bem-vindo ao seu sistema de gerenciamento de materiais de construção BENEVIS
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          <Link to="/produtos">
            <Card className="hover:border-construction-300 hover:shadow transition-all">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total de Produtos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{products.length}</div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/clientes">
            <Card className="hover:border-construction-300 hover:shadow transition-all">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total de Clientes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{customers.length}</div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/contas">
            <Card className="hover:border-construction-300 hover:shadow transition-all">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Saldo de Contas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{formatCurrency(totalOutstanding)}</div>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Produtos Recentes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {products.slice(0, 5).map((product) => (
                  <div key={product.id} className="flex justify-between">
                    <div>{product.name}</div>
                    <div className="font-semibold">{formatCurrency(product.price)}</div>
                  </div>
                ))}
                {products.length === 0 && (
                  <div className="text-muted-foreground">Nenhum produto cadastrado</div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Clientes Recentes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {customers.slice(0, 5).map((customer) => (
                  <div key={customer.id} className="flex justify-between">
                    <div>
                      {customer.name}
                    </div>
                    <div className="font-semibold">
                      {customer.phone || "Sem telefone"}
                    </div>
                  </div>
                ))}
                {customers.length === 0 && (
                  <div className="text-muted-foreground">Nenhum cliente registrado</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="text-center text-sm text-muted-foreground">
          Sistema de Gerenciamento BENEVIS © 2024
        </div>
      </div>
    </Layout>
  );
};

export default Index;
