
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Printer, Eye } from "lucide-react";
import { formatCurrency } from "@/lib/format";

type HistoryRecordCardProps = {
  record: any;
  onViewRecord: (record: any) => void;
  onPrintHistory: (record: any) => void;
  onDeleteClick: (recordId: string) => void;
};

const HistoryRecordCard: React.FC<HistoryRecordCardProps> = ({
  record,
  onViewRecord,
  onPrintHistory,
  onDeleteClick
}) => {
  return (
    <Card key={record.id} className="hover:shadow-md transition-shadow cursor-pointer">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1" onClick={() => onViewRecord(record)}>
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
                onViewRecord(record);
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
                onPrintHistory(record);
              }}
            >
              <Printer className="h-4 w-4" />
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteClick(record.id);
              }}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default HistoryRecordCard;
