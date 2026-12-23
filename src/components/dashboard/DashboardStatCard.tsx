
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import { LucideIcon } from "lucide-react";

interface DashboardStatCardProps {
  title: string;
  value: number;
  count?: number;
  countLabel?: string;
  icon: React.ReactNode;
  showValues: boolean;
  cardColor?: string;
}

const DashboardStatCard: React.FC<DashboardStatCardProps> = ({ 
  title, 
  value, 
  count, 
  countLabel,
  icon, 
  showValues,
  cardColor = ""
}) => {
  const renderValue = (val: number, prefix: string = "") => {
    if (showValues) {
      return prefix + formatCurrency(val);
    }
    return <span className="select-none tracking-wider text-muted-foreground/70">{prefix}R$ •••••</span>;
  };

  return (
    <Card className={`rounded-xl border overflow-hidden transition-colors hover:shadow-md ${cardColor}`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <span className="p-1.5 rounded-md bg-primary/10 text-primary shrink-0">
            {icon}
          </span>
          <span className="truncate">{title}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl xl:text-3xl font-bold tabular-nums">
          {renderValue(value)}
        </div>
        {(count !== undefined && countLabel) && (
          <div className="text-xs sm:text-sm text-muted-foreground mt-1 tabular-nums">
            {showValues ? (
              `${count} ${countLabel}`
            ) : (
              <span className="select-none">••• {countLabel}</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DashboardStatCard;
