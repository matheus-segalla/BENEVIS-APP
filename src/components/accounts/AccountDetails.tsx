
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";
import { useData } from "@/context/DataContext";
import { format } from 'date-fns';
import { toast } from "@/components/ui/sonner";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/integrations/supabase/client";

type AccountDetailsProps = {
  customerId: string;
};

const AccountDetails: React.FC<AccountDetailsProps> = ({ customerId }) => {
  const { findCustomerById } = useData();
  const [account, setAccount] = useState<any | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [paymentAmount, setPaymentAmount] = useState<string>("");
  const [loading, setLoading] = useState(true);
  
  const customer = findCustomerById(customerId);
  
  useEffect(() => {
    const fetchAccountData = async () => {
      setLoading(true);

      try {
        // Fetch account
        const { data: accountData, error: accountError } = await supabase
          .from('accounts')
          .select('*')
          .eq('customer_id', customerId)
          .single();
          
        if (accountError) {
          if (accountError.code === 'PGRST116') {
            // No account found for this customer
            setAccount(null);
          } else {
            console.error("Error fetching account:", accountError);
            toast.error("Erro ao carregar dados da conta");
          }
          setLoading(false);
          return;
        }
        
        setAccount(accountData);
        
        if (accountData) {
          // Fetch account items
          const { data: itemsData, error: itemsError } = await supabase
            .from('account_items')
            .select('*')
            .eq('account_id', accountData.id)
            .order('created_at', { ascending: false });
            
          if (itemsError) {
            console.error("Error fetching account items:", itemsError);
            toast.error("Erro ao carregar itens da conta");
          } else {
            setItems(itemsData || []);
          }
          
          // Use RPC function instead of direct table query
          // Need to cast as any since TypeScript doesn't know about our custom functions
          const { data: paymentsData, error: paymentsError } = await (supabase.rpc as any)(
            'get_account_payments', 
            { account_id_param: accountData.id }
          );
            
          if (paymentsError) {
            console.error("Error fetching payments:", paymentsError);
            toast.error("Erro ao carregar pagamentos");
          } else {
            setPayments(paymentsData || []);
          }
        }
      } catch (err) {
        console.error("Error in account data fetch:", err);
        toast.error("Erro inesperado ao carregar dados da conta");
      }
      
      setLoading(false);
    };
    
    fetchAccountData();
  }, [customerId]);
  
  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!account) return;
    
    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Valor do pagamento inválido");
      return;
    }
    
    try {
      // Using 'as any' to bypass TypeScript checking for custom RPC function
      const { data, error } = await (supabase.rpc as any)(
        'add_account_payment', 
        { 
          account_id_param: account.id, 
          payment_amount: amount
        }
      );
      
      if (error) {
        console.error("Error adding payment:", error);
        toast.error("Erro ao registrar pagamento");
        return;
      }
      
      toast.success("Pagamento registrado com sucesso!");
      setPaymentAmount("");
      
      // Refresh account data
      const { data: updatedAccount } = await supabase
        .from('accounts')
        .select('*')
        .eq('customer_id', customerId)
        .single();
        
      if (updatedAccount) {
        setAccount(updatedAccount);
      }
      
      // Refresh payments using RPC
      // Using 'as any' to bypass TypeScript checking for custom RPC function
      const { data: updatedPayments } = await (supabase.rpc as any)(
        'get_account_payments', 
        { account_id_param: account.id }
      );
        
      if (updatedPayments) {
        setPayments(updatedPayments);
      }
      
      // Refresh items
      const { data: updatedItems } = await supabase
        .from('account_items')
        .select('*')
        .eq('account_id', account.id)
        .order('created_at', { ascending: false });
        
      if (updatedItems) {
        setItems(updatedItems);
      }
      
    } catch (err) {
      console.error("Error in payment submission:", err);
      toast.error("Erro inesperado ao registrar pagamento");
    }
  };
  
  if (loading) {
    return <div className="flex justify-center p-10">Carregando dados da conta...</div>;
  }
  
  if (!customer) {
    return <div className="text-red-600">Cliente não encontrado</div>;
  }
  
  if (!account) {
    return (
      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Conta não encontrada</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Este cliente não possui uma conta aberta.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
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
            <div>
              <h3 className="text-lg font-semibold mb-2">Registrar Pagamento</h3>
              <form onSubmit={handlePaymentSubmit} className="flex space-x-2">
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Valor do pagamento"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="max-w-xs"
                />
                <Button type="submit">Registrar</Button>
              </form>
            </div>
            
            <Separator className="my-4" />
            
            <div>
              <h3 className="text-lg font-semibold mb-2">Pagamentos</h3>
              {payments.length === 0 ? (
                <p className="text-muted-foreground">Nenhum pagamento registrado</p>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Valor</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payments.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell>{format(new Date(payment.data_pagamento), 'dd/MM/yyyy HH:mm')}</TableCell>
                          <TableCell className="font-medium text-green-600">{formatCurrency(payment.valor_pago)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
            
            <Separator className="my-4" />
            
            <div>
              <h3 className="text-lg font-semibold mb-2">Movimentações</h3>
              {items.length === 0 ? (
                <p className="text-muted-foreground">Nenhuma movimentação registrada</p>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Descrição</TableHead>
                        <TableHead>Valor</TableHead>
                        <TableHead>Tipo</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>{format(new Date(item.created_at), 'dd/MM/yyyy HH:mm')}</TableCell>
                          <TableCell>{item.description}</TableCell>
                          <TableCell 
                            className={item.type === 'debit' ? "font-medium text-red-600" : "font-medium text-green-600"}
                          >
                            {formatCurrency(item.amount)}
                          </TableCell>
                          <TableCell>
                            {item.type === 'debit' ? 'Débito' : 'Crédito'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AccountDetails;
