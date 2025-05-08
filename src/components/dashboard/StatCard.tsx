
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  to?: string;
  className?: string;
  blurred?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ 
  title, 
  value, 
  subtitle, 
  icon, 
  to, 
  className,
  blurred = false
}) => {
  const renderValue = () => {
    if (blurred) {
      if (typeof value === 'string' && value.includes('R$')) {
        return <div className="blur-sm select-none">R$ XXXXX,XX</div>;
      }
      return <div className="blur-sm select-none">XXXX</div>;
    }
    return value;
  };

  const content = (
    <Card className={`card-hover group rounded-xl overflow-hidden border-2 ${className}`}>
      <CardHeader className="pb-2">
        <CardTitle className={`flex items-center gap-2 text-sm font-medium text-muted-foreground`}>
          {icon && <span className="p-1.5 rounded-md bg-primary/10 text-primary">{icon}</span>}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold group-hover:text-primary transition-colors">
          {renderValue()}
        </div>
        {subtitle && (
          <div className="text-sm text-muted-foreground mt-1">
            {blurred && subtitle.includes('R$') ? (
              <span className="blur-sm select-none">XXXX vendas</span>
            ) : subtitle}
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (to) {
    return <Link to={to} className="block">{content}</Link>;
  }

  return content;
};

export default StatCard;
