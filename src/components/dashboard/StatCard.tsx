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
  const content;
  if (to) {
    return <Link to={to} className="block">{content}</Link>;
  }
  return content;
};
export default StatCard;