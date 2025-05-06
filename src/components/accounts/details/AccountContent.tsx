
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/format";
import AccountPaymentForm from "./AccountPaymentForm";
import PaymentsTable from "./PaymentsTable";
import AccountItemsTable from "./AccountItemsTable";
import { Customer } from "@/types/models";

type AccountContentProps = {
  account: any;
  customer: Customer;
  payments: any[];
  items: any[];
  onPaymentSuccess: () => void;
};

const AccountContent: React.FC<AccountContentProps> = ({
  account,
  customer,
  payments,
  items,
  onPaymentSuccess
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl flex justify-between">
          <span>Conta de {customer.name}</span>
          <span className={account.balance > 0 ? "text-red-600" : "text-green-600"}>
            Saldo: {formatCurrency(account.balance)}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <AccountPaymentForm 
            account={account}
            onPaymentSuccess={onPaymentSuccess}
          />
          
          <Separator className="my-4" />
          
          <div>
            <h3 className="text-lg font-semibold mb-2">Pagamentos</h3>
            <PaymentsTable payments={payments} />
          </div>
          
          <Separator className="my-4" />
          
          <div>
            <h3 className="text-lg font-semibold mb-2">Movimentações</h3>
            <AccountItemsTable items={items} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AccountContent;
