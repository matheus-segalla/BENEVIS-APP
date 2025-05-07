
import React, { useState } from "react";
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
    <div className="space-y-6">
      {/* Customer Header Information */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">{customer.name}</h1>
          <div className="text-gray-500 space-y-0.5">
            {customer.phone && <div>{customer.phone}</div>}
            {customer.address && <div className="uppercase">{customer.address}</div>}
          </div>
        </div>
        
        <div className="mt-4 md:mt-0 flex flex-col items-end">
          <div className="text-2xl font-bold text-red-600">
            Saldo: {formatCurrency(account.balance)}
          </div>
          <div className={`mt-1 px-3 py-1 rounded-md text-xs ${account.balance > 0 ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}>
            {account.balance > 0 ? "Em aberto" : "Pago"}
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full grid grid-cols-3 mb-6">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="add-products">Adicionar Produtos</TabsTrigger>
          <TabsTrigger value="manage-products">Gerenciar Produtos</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-8">
          {/* Payment Form */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Registrar Pagamento</h2>
            </div>
            <AccountPaymentForm 
              account={account}
              onPaymentSuccess={onPaymentSuccess}
            />
          </div>

          {/* Payments Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Pagamentos</h2>
            <PaymentsTable 
              payments={payments} 
              onPaymentRemoved={onPaymentSuccess} 
            />
          </div>
          
          {/* Transactions Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Movimentações</h2>
            <AccountItemsTable items={items} />
          </div>
        </TabsContent>
        
        <TabsContent value="add-products">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Adicionar Produtos</h2>
            <AddAccountProductForm
              account={account}
              onSuccess={onPaymentSuccess}
            />
          </div>
        </TabsContent>
        
        <TabsContent value="manage-products">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Gerenciar produtos da conta</h2>
            <ManageAccountItems 
              items={items}
              account={account}
              onItemsChange={onPaymentSuccess}
              products={products}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AccountContent;
