
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface ComparisonStatCardProps {
  title: string;
  value: number;
  count?: number;
  countLabel?: string;
  icon: React.ReactNode;
  showValues: boolean;
  cardColor?: string;
  previousValue?: number;
  previousCount?: number;
  variation?: number;
  showComparison?: boolean;
}

const ComparisonStatCard: React.FC<ComparisonStatCardProps> = ({ 
  title, 
  value, 
  count, 
  countLabel,
  icon, 
  showValues,
  cardColor = "",
  previousValue,
  previousCount,
  variation,
  showComparison = false
}) => {
  // Function to render blurred or visible values
  const renderValue = (value: number, prefix: string = "") => {
    if (showValues) {
      return prefix + formatCurrency(value);
    }
    return <span className="blur-sm select-none">{prefix}R$ XXXXX,XX</span>;
  };

  const renderVariation = () => {
    if (!showComparison || variation === undefined || !showValues) return null;

    const isPositive = variation > 0;
    const isNegative = variation < 0;
    const isNeutral = variation === 0;

    const TrendIcon = isPositive ? TrendingUp : isNegative ? TrendingDown : Minus;
    const colorClass = isPositive ? "text-green-600" : isNegative ? "text-red-600" : "text-gray-600";

    return (
      <div className={`flex items-center text-xs ${colorClass} mt-1`}>
        <TrendIcon className="h-3 w-3 mr-1" />
        <span>{Math.abs(variation).toFixed(1)}%</span>
        <span className="ml-1 text-muted-foreground">vs anterior</span>
      </div>
    );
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
        {renderVariation()}
        {showComparison && previousValue !== undefined && showValues && (
          <div className="text-xs text-muted-foreground mt-1">
            Anterior: {formatCurrency(previousValue)}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ComparisonStatCard;
