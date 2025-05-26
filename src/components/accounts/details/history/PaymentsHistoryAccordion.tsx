
import React from "react";
import { 
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger 
} from "@/components/ui/accordion";
import { formatCurrency } from "@/lib/format";

type PaymentsHistoryAccordionProps = {
  paymentsData?: any[];
};

const PaymentsHistoryAccordion: React.FC<PaymentsHistoryAccordionProps> = ({ paymentsData }) => {
  if (!paymentsData || paymentsData.length === 0) return null;
  
  return (
    <div className="mb-8">
      <h2 className="text-xl font-semibold mb-4">Histórico de Pagamentos</h2>
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="payments">
          <AccordionTrigger className="py-4 px-4 bg-muted/30 rounded-t-md">
            Visualizar pagamentos
          </AccordionTrigger>
          <AccordionContent className="border border-t-0 rounded-b-md p-4">
            {paymentsData.length === 0 ? (
              <p className="text-muted-foreground">Nenhum pagamento registrado</p>
            ) : (
              <div className="space-y-4">
                {paymentsData.map((payment) => (
                  <div key={payment.id} className="flex justify-between items-center border-b pb-2">
                    <div>
                      <p>{new Date(payment.data_pagamento).toLocaleDateString()} às {new Date(payment.data_pagamento).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    </div>
                    <div className="font-medium text-green-600">
                      {formatCurrency(payment.valor_pago)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};

export default PaymentsHistoryAccordion;
