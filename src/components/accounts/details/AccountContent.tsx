
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/format";
import AccountPaymentForm from "./AccountPaymentForm";
import PaymentsTable from "./PaymentsTable";
import AccountItemsTable from "./AccountItemsTable";
import { Customer } from "@/types/models";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AddAccountProductForm from "./AddAccountProductForm";
import ManageAccountItems from "./ManageAccountItems";
import { useData } from "@/context/DataContext";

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
  const { products } = useData();
  const [activeTab, setActiveTab] = useState("overview");
  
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
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="add-products">Adicionar Produtos</TabsTrigger>
            <TabsTrigger value="manage-products">Gerenciar Produtos</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-4">
            <AccountPaymentForm 
              account={account}
              onPaymentSuccess={onPaymentSuccess}
            />
            
            <Separator className="my-4" />
            
            <div>
              <h3 className="text-lg font-semibold mb-2">Pagamentos</h3>
              <PaymentsTable 
                payments={payments} 
                onPaymentRemoved={onPaymentSuccess} 
              />
            </div>
            
            <Separator className="my-4" />
            
            <div>
              <h3 className="text-lg font-semibold mb-2">Movimentações</h3>
              <AccountItemsTable items={items} />
            </div>
          </TabsContent>
          
          <TabsContent value="add-products">
            <AddAccountProductForm
              account={account}
              onSuccess={onPaymentSuccess}
            />
          </TabsContent>
          
          <TabsContent value="manage-products">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Gerenciar produtos da conta</h3>
              <ManageAccountItems 
                items={items}
                account={account}
                onItemsChange={onPaymentSuccess}
                products={products}
              />
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default AccountContent;
