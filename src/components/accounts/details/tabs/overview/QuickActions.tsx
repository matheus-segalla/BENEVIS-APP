
import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, History, CreditCard, FileX } from "lucide-react";
import AccountPaymentForm from "../../AccountPaymentForm";

type QuickActionsProps = {
  account: any;
  onPaymentSuccess: () => void;
  onOpenClearAccount: () => void;
  canClearAccount: boolean;
  onAccountCleared?: (customerId: string) => void;
};

const QuickActions: React.FC<QuickActionsProps> = ({
  account,
  onPaymentSuccess,
  onOpenClearAccount,
  canClearAccount,
  onAccountCleared
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Payment Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Registrar Pagamento
          </CardTitle>
        </CardHeader>
        <CardContent>
          <AccountPaymentForm
            account={account}
            onPaymentSuccess={onPaymentSuccess}
            onAccountCleared={onAccountCleared}
          />
        </CardContent>
      </Card>

      {/* Quick Action Buttons */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Ações Rápidas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {canClearAccount && (
            <Button 
              onClick={onOpenClearAccount}
              variant="destructive" 
              className="w-full"
            >
              <FileX className="mr-2 h-4 w-4" />
              Quitar Conta Manualmente
            </Button>
          )}
          
          <div className="text-sm text-muted-foreground pt-2">
            {canClearAccount ? (
              "Você pode quitar a conta manualmente ou através de pagamentos."
            ) : (
              "Adicione itens à conta para habilitar mais ações."
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default QuickActions;
