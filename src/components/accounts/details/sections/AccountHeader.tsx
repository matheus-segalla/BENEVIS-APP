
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
    <div className="border-b pb-4 space-y-4">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold tracking-tight uppercase break-words text-gray-900">
            {customer.name}
          </h1>
          <div className="text-xs sm:text-sm text-gray-500 mt-1 space-y-0.5">
            {customer.address && (
              <div>
                <span className="font-semibold mr-1">Endereço:</span>
                <span className="uppercase">{customer.address}</span>
              </div>
            )}
            {customer.phone && (
              <div>
                <span className="font-semibold mr-1">Telefone:</span>
                <span>{customer.phone}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden shrink-0">
          <PrintOptions />
          <Button
            onClick={onPrint}
            variant="outline"
            className="flex items-center gap-1.5"
            type="button"
          >
            <Printer className="h-4 w-4" />
            Imprimir
          </Button>
        </div>
      </div>

      {/* Balance highlight */}
      <Alert className={account.balance > 0 ? "bg-red-50 border-red-200 rounded-xl" : "bg-green-50 border-green-200 rounded-xl"}>
        <BanknoteIcon className={account.balance > 0 ? "text-red-600" : "text-green-600"} />
        <AlertDescription className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-sm font-medium text-gray-700">Saldo atual</span>
          <span className={`text-xl sm:text-2xl font-bold tabular-nums ${account.balance > 0 ? "text-red-700" : "text-green-700"}`}>
            {formatCurrency(account.balance)}
          </span>
        </AlertDescription>
      </Alert>

      {/* Action buttons: responsive grid on mobile, inline row on desktop */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 print:hidden">
        {onOpenPaymentForm && (
          <Button
            onClick={onOpenPaymentForm}
            className="bg-green-600 hover:bg-green-700 text-white flex items-center justify-center gap-1.5 col-span-2 sm:col-span-1"
            type="button"
          >
            <CreditCard className="h-4 w-4" />
            {isMobile ? "Registrar Pagamento" : "REGISTRAR PAGAMENTO"}
          </Button>
        )}

        {onOpenPaymentHistory && (
          <Button
            onClick={onOpenPaymentHistory}
            variant="outline"
            className="border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 flex items-center justify-center gap-1.5"
            type="button"
          >
            <History className="h-4 w-4" />
            {isMobile ? "Pagamentos" : "PAGAMENTOS RECENTES"}
          </Button>
        )}

        {canClearAccount && onOpenClearAccount && (
          <Button
            onClick={onOpenClearAccount}
            variant="destructive"
            className="flex items-center justify-center gap-1.5"
            type="button"
          >
            {isMobile ? "Quitar Conta" : "QUITAR CONTA"}
          </Button>
        )}
      </div>
    </div>
  );
};

export default AccountHeader;
