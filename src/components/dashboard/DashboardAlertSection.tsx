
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
            {items.slice(0, 3).map((item) => (
              <div key={item.id} className="flex justify-between items-center border-b pb-2">
                <span className="font-medium">{item.name}</span>
                {valueField && (
                  <span className={showValues ? valueLabel : "blur-sm select-none"}>
                    {showValues ? formatCurrency(item[valueField]) : "R$ XXXX,XX"}
                  </span>
                )}
                {!valueField && (
                  <span className={valueLabel || "text-amber-600 text-sm"}>
                    {valueLabel || "Alerta"}
                  </span>
                )}
              </div>
            ))}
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
