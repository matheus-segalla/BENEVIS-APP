
import React, { useState } from "react";
import EmptyHistoryState from "./history/EmptyHistoryState";
import DeleteHistoryDialog from "./dialogs/DeleteHistoryDialog";
import ViewHistoryAccountDialog from "./dialogs/ViewHistoryAccountDialog";
import { useAccountHistory } from "./hooks/useAccountHistory";
import { 
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger 
} from "@/components/ui/accordion";
import { formatCurrency } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Printer, Eye } from "lucide-react";
import { handleHistoryPrint } from "./history/handleHistoryPrint";
import PrintableHistoryItem from "./history/PrintableHistoryItem";

type AccountHistoryProps = {
  customerId: string;
  paymentsData?: any[];
};

const AccountHistoryTab: React.FC<AccountHistoryProps> = ({ customerId, paymentsData }) => {
  const {
    historyRecords,
    loading,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    isDeleting,
    handleDeleteClick,
    handleConfirmDelete,
    totalSpent
  } = useAccountHistory(customerId);

  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  const handlePrintHistory = (record: any) => {
    const printRef = { current: document.createElement('div') };
    printRef.current.innerHTML = `
      <div>
        <h1>Histórico de Quitação</h1>
        <p>Data: ${new Date(record.cleared_at).toLocaleDateString()}</p>
        <p>Total: ${formatCurrency(record.balance_before)}</p>
      </div>
    `;
    handleHistoryPrint(printRef);
  };

  const handleViewRecord = (record: any) => {
    setSelectedRecord(record);
    setIsViewDialogOpen(true);
  };

  // Render payment history accordion if paymentsData is provided
  const renderPaymentsAccordion = () => {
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

  // Show total spending card when there's history data
  const renderTotalSpentCard = () => {
    if (historyRecords.length === 0) return null;
    
    return (
      <Card className="mb-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Total Histórico de Gastos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-primary">{formatCurrency(totalSpent)}</div>
          <p className="text-sm text-muted-foreground mt-1">
            Total de valor quitado em todas as contas anteriores
          </p>
        </CardContent>
      </Card>
    );
  };

  if (loading || (historyRecords.length === 0 && !paymentsData?.length)) {
    return <EmptyHistoryState isLoading={loading} />;
  }

  return (
    <div className="space-y-6">
      {renderPaymentsAccordion()}
      
      {renderTotalSpentCard()}
      
      {historyRecords.length > 0 && (
        <>
          <h2 className="text-xl font-semibold">Histórico de Quitações</h2>
          
          <div className="grid gap-4">
            {historyRecords.map((record) => (
              <Card key={record.id} className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1" onClick={() => handleViewRecord(record)}>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-lg">
                          Quitação em {new Date(record.cleared_at).toLocaleDateString()}
                        </h3>
                        <span className="font-bold text-red-600 text-lg">
                          {formatCurrency(record.balance_before)}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>
                          Às {new Date(record.cleared_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                        <div className="flex items-center gap-4">
                          <span>Total pago: {formatCurrency(record.total_paid)}</span>
                          <span>Movimentações: {(record.items?.length || 0) + (record.payments?.length || 0)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewRecord(record);
                        }}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Ver
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePrintHistory(record);
                        }}
                      >
                        <Printer className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteClick(record.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Hidden printable content */}
      <div className="hidden">
        {historyRecords.map((record) => (
          <PrintableHistoryItem key={`print-${record.id}`} record={record} />
        ))}
      </div>

      <ViewHistoryAccountDialog
        isOpen={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
        record={selectedRecord}
        onPrint={handlePrintHistory}
        onDelete={(recordId) => {
          setIsViewDialogOpen(false);
          handleDeleteClick(recordId);
        }}
      />

      <DeleteHistoryDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirmDelete={handleConfirmDelete}
        isSubmitting={isDeleting}
      />
    </div>
  );
};

export default AccountHistoryTab;
