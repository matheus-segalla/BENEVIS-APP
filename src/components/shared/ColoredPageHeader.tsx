
import React from "react";
import { Button } from "@/components/ui/button";
import { LucideIcon } from "lucide-react";

type ColorTheme = 
  | "construction" 
  | "orders" 
  | "accounts" 
  | "receipt" 
  | "budget" 
  | "sales" 
  | "customers"
  | "dashboard";

interface ColoredPageHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  theme: ColorTheme;
  onCreateNew?: () => void;
  createButtonText?: string;
  isProcessingAction?: boolean;
  children?: React.ReactNode;
}

const themeConfig = {
  construction: {
    bgGradient: "bg-gradient-to-r from-construction-50 to-construction-100",
    titleColor: "text-construction-800",
    buttonBg: "bg-construction-600 hover:bg-construction-700",
    iconColor: "text-construction-600",
    borderColor: "border-construction-200"
  },
  orders: {
    bgGradient: "bg-gradient-to-r from-orders-50 to-orders-100",
    titleColor: "text-orders-800",
    buttonBg: "bg-orders-600 hover:bg-orders-700",
    iconColor: "text-orders-600",
    borderColor: "border-orders-200"
  },
  accounts: {
    bgGradient: "bg-gradient-to-r from-accounts-50 to-accounts-100",
    titleColor: "text-accounts-800",
    buttonBg: "bg-accounts-600 hover:bg-accounts-700",
    iconColor: "text-accounts-600",
    borderColor: "border-accounts-200"
  },
  receipt: {
    bgGradient: "bg-gradient-to-r from-receipt-50 to-receipt-100",
    titleColor: "text-receipt-800",
    buttonBg: "bg-receipt-600 hover:bg-receipt-700",
    iconColor: "text-receipt-600",
    borderColor: "border-receipt-200"
  },
  budget: {
    bgGradient: "bg-gradient-to-r from-budget-50 to-budget-100",
    titleColor: "text-budget-800",
    buttonBg: "bg-budget-600 hover:bg-budget-700",
    iconColor: "text-budget-600",
    borderColor: "border-budget-200"
  },
  sales: {
    bgGradient: "bg-gradient-to-r from-sales-50 to-sales-100",
    titleColor: "text-sales-800",
    buttonBg: "bg-sales-600 hover:bg-sales-700",
    iconColor: "text-sales-600",
    borderColor: "border-sales-200"
  },
  customers: {
    bgGradient: "bg-gradient-to-r from-customers-50 to-customers-100",
    titleColor: "text-customers-800",
    buttonBg: "bg-customers-600 hover:bg-customers-700",
    iconColor: "text-customers-600",
    borderColor: "border-customers-200"
  },
  dashboard: {
    bgGradient: "bg-gradient-to-r from-primary/5 to-accent/5",
    titleColor: "text-primary",
    buttonBg: "bg-primary hover:bg-primary/90",
    iconColor: "text-primary",
    borderColor: "border-primary/20"
  }
};

const ColoredPageHeader: React.FC<ColoredPageHeaderProps> = ({
  title,
  description,
  icon: Icon,
  theme,
  onCreateNew,
  createButtonText = "Novo",
  isProcessingAction = false,
  children
}) => {
  const config = themeConfig[theme];

  return (
    <div className={`${config.bgGradient} ${config.borderColor} border rounded-lg p-6 mb-6 shadow-sm`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="p-2 rounded-lg bg-white/70 shadow-sm">
              <Icon className={`h-8 w-8 ${config.iconColor}`} />
            </div>
          )}
          <div>
            <h1 className={`text-3xl font-bold ${config.titleColor}`}>
              {title}
            </h1>
            {description && (
              <p className="text-muted-foreground mt-1 text-sm">
                {description}
              </p>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {children}
          {onCreateNew && (
            <Button 
              onClick={onCreateNew}
              disabled={isProcessingAction}
              className={`${config.buttonBg} text-white shadow-md hover:shadow-lg transition-all`}
            >
              {createButtonText}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ColoredPageHeader;
