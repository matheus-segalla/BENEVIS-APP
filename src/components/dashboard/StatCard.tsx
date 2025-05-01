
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
}

const StatCard: React.FC<StatCardProps> = ({ 
  title, 
  value, 
  subtitle, 
  icon, 
  to, 
  className
}) => {
  const content = (
    <Card className={`hover:border-construction-300 hover:shadow transition-all ${className}`}>
      <CardHeader className="pb-2">
        <CardTitle className={`flex items-center gap-2 text-sm font-medium text-muted-foreground`}>
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{value}</div>
        {subtitle && <div className="text-sm text-muted-foreground">{subtitle}</div>}
      </CardContent>
    </Card>
  );

  if (to) {
    return <Link to={to}>{content}</Link>;
  }

  return content;
};

export default StatCard;
