
import React from "react";
import { Customer } from "@/types/models";
import { formatCurrency } from "@/lib/format";
import { BanknoteIcon, CreditCard, History, Printer } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import PrintOptions from "@/components/shared/PrintOptions";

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
      <div className="flex justify-between items-start mb-2">
        <h1 className="text-3xl font-bold tracking-tight uppercase">{customer.name}</h1>
        
        <div className="flex flex-col items-end gap-3">
          {/* Print Options */}
          <div className="print:hidden">
            <PrintOptions />
          </div>
          
          {/* 2x2 Grid for buttons */}
          <div className="grid grid-cols-2 gap-2 print:hidden">
            {/* Row 1 - IMPRIMIR + PAGAMENTOS RECENTES */}
            <Button
              onClick={onPrint}
              variant="outline"
              className="flex items-center gap-1"
              type="button"
              size={isMobile ? "sm" : "default"}
            >
              <Printer className="h-4 w-4" />
              {isMobile ? "IMPRIMIR" : "IMPRIMIR"}
            </Button>

            {onOpenPaymentHistory && (
              <Button
                onClick={onOpenPaymentHistory}
                className="bg-yellow-600 hover:bg-yellow-700 text-white flex items-center gap-1"
                type="button"
                size={isMobile ? "sm" : "default"}
              >
                <History className="h-4 w-4" />
                {isMobile ? "HISTÓRICO" : "PAGAMENTOS RECENTES"}
              </Button>
            )}

            {/* Row 2 - REGISTRAR PAGAMENTO + QUITAR CONTA */}
            {onOpenPaymentForm && (
              <Button
                onClick={onOpenPaymentForm}
                className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-1"
                type="button"
                size={isMobile ? "sm" : "default"}
              >
                <CreditCard className="h-4 w-4" />
                {isMobile ? "PAGAMENTO" : "REGISTRAR PAGAMENTO"}
              </Button>
            )}
            
            {canClearAccount && onOpenClearAccount && (
              <Button
                onClick={onOpenClearAccount}
                variant="destructive"
                className="flex items-center gap-1"
                type="button"
                size={isMobile ? "sm" : "default"}
              >
                {isMobile ? "QUITAR" : "QUITAR CONTA"}
              </Button>
            )}
          </div>
        </div>
      </div>
      
      {/* Customer info section */}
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
