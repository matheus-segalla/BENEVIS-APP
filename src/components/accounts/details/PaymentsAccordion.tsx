
import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import PaymentsTable from "./PaymentsTable";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { List } from "lucide-react";

type PaymentsAccordionProps = {
  payments: any[];
  customerName: string;
  onDeletePayment: (paymentId: string) => void;
  showViewAll?: boolean;
  onViewAll?: () => void;
};

const PaymentsAccordion: React.FC<PaymentsAccordionProps> = ({ 
  payments, 
  customerName, 
  onDeletePayment,
  showViewAll = false,
  onViewAll
}) => {
  const totalPaid = payments.reduce((sum, payment) => sum + payment.valor_pago, 0);

  return (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value="payments">
        <div className="flex items-center justify-between">
          <AccordionTrigger>
            <span className="font-medium">
              Pagamentos ({payments.length}) - Total: {formatCurrency(totalPaid)}
            </span>
          </AccordionTrigger>
          {showViewAll && onViewAll && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onViewAll} 
              className="mr-4"
            >
              <List className="h-4 w-4 mr-1" />
              Ver todos
            </Button>
          )}
        </div>
        <AccordionContent>
          <PaymentsTable 
            payments={payments} 
            customerName={customerName} 
            onDeletePayment={onDeletePayment} 
          />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default PaymentsAccordion;
