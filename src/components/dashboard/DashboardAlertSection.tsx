
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { formatCurrency } from "@/lib/format";

interface AlertItem {
  id: string;
  name: string;
  [key: string]: any;
}

interface DashboardAlertSectionProps {
  title: string;
  items: AlertItem[];
  emptyMessage: string;
  showValues?: boolean;
  valueField?: string;
  valueLabel?: string;
  iconColor?: string;
}

const DashboardAlertSection: React.FC<DashboardAlertSectionProps> = ({
  title,
  items,
  emptyMessage,
  showValues = true,
  valueField,
  valueLabel,
  iconColor = "text-amber-500"
}) => {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center">
          <AlertCircle className={`h-4 w-4 mr-2 ${iconColor}`} />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {items.length > 0 ? (
          <div className="space-y-2">
            {items.slice(0, 3).map((item) => {
              const displayName = item.customerName || item.name || "Sem nome";
              return (
                <div key={item.id} className="flex justify-between items-center gap-2 border-b pb-2 last:border-b-0">
                  <span className="font-medium text-sm truncate">{displayName}</span>
                  {valueField && (
                    <span className="text-sm font-semibold text-red-600 tabular-nums shrink-0">
                      {showValues ? formatCurrency(item[valueField]) : "R$ •••••"}
                    </span>
                  )}
                  {!valueField && (
                    <span className="text-amber-600 text-xs font-medium shrink-0">
                      {valueLabel || "Alerta"}
                    </span>
                  )}
                </div>
              );
            })}
            {items.length > 3 && (
              <div className="text-xs text-muted-foreground text-right pt-1">
                + {items.length - 3} {title.toLowerCase()}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-4 text-muted-foreground">
            {emptyMessage}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DashboardAlertSection;
