
import React from "react";
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from "@/components/ui/enhanced-card";
import { formatCurrency } from "@/lib/format";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface EnhancedDashboardStatCardProps {
  title: string;
  value: number;
  count?: number;
  countLabel?: string;
  icon: React.ReactNode;
  showValues: boolean;
  cardColor?: string;
  trend?: number; // Percentual de mudança
  sparklineData?: number[];
}

const EnhancedDashboardStatCard: React.FC<EnhancedDashboardStatCardProps> = ({ 
  title, 
  value, 
  count, 
  countLabel,
  icon, 
  showValues,
  cardColor = "",
  trend,
  sparklineData
}) => {
  // Function to render blurred or visible values
  const renderValue = (value: number, prefix: string = "") => {
    if (showValues) {
      return prefix + formatCurrency(value);
    }
    return <span className="blur-sm select-none">{prefix}R$ XXXXX,XX</span>;
  };

  const getTrendIcon = () => {
    if (!trend) return <Minus className="h-4 w-4 text-gray-400" />;
    if (trend > 0) return <TrendingUp className="h-4 w-4 text-green-500" />;
    return <TrendingDown className="h-4 w-4 text-red-500" />;
  };

  const getTrendColor = () => {
    if (!trend) return "text-gray-500";
    return trend > 0 ? "text-green-600" : "text-red-600";
  };

  return (
    <EnhancedCard variant="gradient" className={`overflow-hidden transition-all hover:shadow-lg group ${cardColor}`}>
      <EnhancedCardHeader className="pb-2 relative">
        <EnhancedCardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
              {icon}
            </span>
            {title}
          </div>
          {trend !== undefined && (
            <div className={`flex items-center gap-1 text-xs ${getTrendColor()}`}>
              {getTrendIcon()}
              {showValues ? `${Math.abs(trend)}%` : <span className="blur-sm">X%</span>}
            </div>
          )}
        </EnhancedCardTitle>
      </EnhancedCardHeader>
      <EnhancedCardContent>
        <div className="space-y-2">
          <div className="text-3xl font-bold group-hover:scale-105 transition-transform">
            {renderValue(value)}
          </div>
          
          {(count !== undefined && countLabel) && (
            <div className="text-sm text-muted-foreground">
              {showValues ? (
                `${count} ${countLabel}`
              ) : (
                <span className="blur-sm select-none">XXXX {countLabel}</span>
              )}
            </div>
          )}

          {/* Mini Sparkline */}
          {sparklineData && sparklineData.length > 0 && (
            <div className="h-8 flex items-end gap-0.5 mt-2">
              {sparklineData.slice(-10).map((point, index) => {
                const maxValue = Math.max(...sparklineData);
                const height = (point / maxValue) * 100;
                return (
                  <div
                    key={index}
                    className="flex-1 bg-primary/30 rounded-sm transition-all hover:bg-primary/50"
                    style={{ height: `${height}%` }}
                  />
                );
              })}
            </div>
          )}
        </div>
      </EnhancedCardContent>
    </EnhancedCard>
  );
};

export default EnhancedDashboardStatCard;
