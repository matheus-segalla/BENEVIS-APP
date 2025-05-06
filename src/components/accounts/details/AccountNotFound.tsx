
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

const AccountNotFound: React.FC = () => {
  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle className="flex items-center">
          <AlertTriangle className="h-5 w-5 text-amber-500 mr-2" />
          <span>Conta não encontrada</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p>Este cliente não possui uma conta aberta.</p>
        <p className="text-muted-foreground mt-2">
          Você pode criar uma conta para este cliente adicionando um produto ou serviço ao fiado.
        </p>
      </CardContent>
    </Card>
  );
};

export default AccountNotFound;
