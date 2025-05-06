
import React from "react";
import { useData } from "@/context/DataContext";
import { formatCurrency } from "@/lib/format";

const AccountsList = () => {
  const { accounts, customers, findCustomerById } = useData();

  // Filter accounts with balance > 0
  const activeAccounts = accounts.filter(account => account.balance > 0);

  return (
    <div className="space-y-4">
      {activeAccounts.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          Nenhuma conta em aberto
        </div>
      ) : (
        activeAccounts.map((account) => {
          const customer = findCustomerById(account.customerId);
          if (!customer) return null;

          return (
            <div
              key={account.id}
              className="border rounded-md p-4 hover:bg-gray-50"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-medium">{customer.name}</h3>
                  <p className="text-sm text-gray-500">{customer.phone}</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-red-600">
                    {formatCurrency(account.balance)}
                  </div>
                  <div className="text-sm">
                    {account.items.length} {account.items.length === 1 ? "item" : "itens"}
                  </div>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};

export default AccountsList;
