
import React from "react";
import { Customer } from "@/types/models";
import { formatCurrency } from "@/lib/format";
import { BanknoteIcon, CreditCard, History } from "lucide-react";
import AccountPrintButton from "../AccountPrintButton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";

type AccountHeaderProps = {
  customer: Customer;
  account: any;
  onPrint: () => void;
  onOpenClearAccount?: () => void;
  canClearAccount?: boolean;
  onOpenPaymentForm?: () => void;
  onOpenPaymentHistory?: () => void;
};

const AccountHeader: React.FC<AccountHeaderProps> = ({
  customer,
  account,
  onPrint,
  onOpenClearAccount,
  canClearAccount,
  onOpenPaymentForm,
  onOpenPaymentHistory,
}) => {
  const isMobile = useIsMobile();

  return (
    <div className="border-b pb-4">
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-3xl font-bold tracking-tight uppercase">{customer.name}</h1>
        <div className="flex items-center gap-2">
          <AccountPrintButton onPrint={onPrint} />
          
          {onOpenPaymentForm && (
            <Button
              onClick={onOpenPaymentForm}
              className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-1 print:hidden"
              type="button"
              size={isMobile ? "sm" : "default"}
            >
              <CreditCard className="h-4 w-4" />
              REGISTRAR PAGAMENTO
            </Button>
          )}

          {onOpenPaymentHistory && (
            <Button
              onClick={onOpenPaymentHistory}
              className="bg-yellow-600 hover:bg-yellow-700 text-white flex items-center gap-1 print:hidden"
              type="button"
              size={isMobile ? "sm" : "default"}
            >
              <History className="h-4 w-4" />
              PAGAMENTOS RECENTES
            </Button>
          )}
          
          {canClearAccount && onOpenClearAccount && (
            <Button
              onClick={onOpenClearAccount}
              variant="destructive"
              className="flex items-center gap-1 print:hidden"
              type="button"
              size={isMobile ? "sm" : "default"}
            >
              Quitar Conta
            </Button>
          )}
        </div>
      </div>
      
      <div className="text-gray-500 mt-1">
        {customer.address && (
          <div className="flex">
            <span className="font-semibold mr-1">Endereço:</span>
            <span className="uppercase">{customer.address}</span>
          </div>
        )}
        {customer.phone && (
          <div className="flex">
            <span className="font-semibold mr-1">Telefone:</span>
            <span>{customer.phone}</span>
          </div>
        )}
      </div>

      {/* Enhanced balance display */}
      <div className="mt-4">
        <Alert className={account.balance > 0 ? "bg-red-50 border-red-200" : "bg-green-50 border-green-200"}>
          <BanknoteIcon className={account.balance > 0 ? "text-red-600" : "text-green-600"} />
          <AlertDescription>
            <span className="text-lg font-bold">
              Saldo: {formatCurrency(account.balance)}
            </span>
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
};

export default AccountHeader;
