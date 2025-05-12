
import React from "react";
import Layout from "@/components/Layout";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { InfoIcon } from "lucide-react";

const Receipts = () => {
  return (
    <Layout>
      <div className="container mx-auto py-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Recibos</h1>
            <p className="text-muted-foreground mt-1">
              Emissão de recibos avulsos para clientes.
            </p>
          </div>
        </div>
        
        <Alert className="my-8">
          <InfoIcon className="h-5 w-5" />
          <AlertTitle>Funcionalidade indisponível</AlertTitle>
          <AlertDescription>
            A funcionalidade de recibos está temporariamente indisponível devido a problemas técnicos.
            Nossa equipe está trabalhando para resolver o problema o mais breve possível.
          </AlertDescription>
        </Alert>
      </div>
    </Layout>
  );
};

export default Receipts;
