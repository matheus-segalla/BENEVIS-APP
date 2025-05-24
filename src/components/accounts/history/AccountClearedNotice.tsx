
import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, History, CheckCircle } from "lucide-react";

type AccountClearedNoticeProps = {
  customer: any;
  onBack: () => void;
  onViewHistory: () => void;
};

const AccountClearedNotice: React.FC<AccountClearedNoticeProps> = ({
  customer,
  onBack,
  onViewHistory
}) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center mb-6">
        <Button
          variant="outline"
          onClick={onBack}
          size="sm"
          className="flex items-center gap-1"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Button>
        <h1 className="text-3xl font-bold ml-4">Contas de Clientes</h1>
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <CheckCircle className="h-16 w-16 text-green-500" />
          </div>
          <CardTitle className="text-2xl text-green-600">
            Conta Quitada!
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-lg text-muted-foreground">
            A conta de <strong>{customer.name}</strong> foi quitada completamente e movida para o histórico.
          </p>
          
          <p className="text-sm text-muted-foreground">
            Você pode visualizar o histórico completo da conta, incluindo todos os itens e pagamentos realizados.
          </p>

          <div className="flex gap-3 justify-center pt-4">
            <Button variant="outline" onClick={onBack}>
              Voltar às Contas
            </Button>
            <Button onClick={onViewHistory} className="gap-2">
              <History className="h-4 w-4" />
              Ver Histórico
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AccountClearedNotice;
