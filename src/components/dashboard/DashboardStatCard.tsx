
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
  // Function to render blurred or visible values
  const renderValue = (value: number, prefix: string = "") => {
    if (showValues) {
      return prefix + formatCurrency(value);
    }
    return <span className="blur-sm select-none">{prefix}R$ XXXXX,XX</span>;
  };

  return (
    <Card className={`rounded-xl border-2 overflow-hidden transition-all hover:shadow-md ${cardColor}`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <span className="p-1.5 rounded-md bg-primary/10 text-primary">
            {icon}
          </span>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">
          {renderValue(value)}
        </div>
        {(count !== undefined && countLabel) && (
          <div className="text-sm text-muted-foreground mt-1">
            {showValues ? (
              `${count} ${countLabel}`
            ) : (
              <span className="blur-sm select-none">XXXX {countLabel}</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DashboardStatCard;
