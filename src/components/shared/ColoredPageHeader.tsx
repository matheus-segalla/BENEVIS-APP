
import React from "react";
import { Button } from "@/components/ui/button";
import { LucideIcon, Plus } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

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
  const isMobile = useIsMobile();

  if (isMobile) {
    // Em mobile, MobileHeader já exibe o título principal: manter banner compacto sem duplicar H1
    if (!onCreateNew && !children && !description) {
      return null;
    }

    return (
      <div className={`${config.bgGradient} ${config.borderColor} border rounded-xl p-3.5 mb-4 shadow-xs`}>
        <div className="flex flex-col gap-3">
          {description && (
            <div className="flex items-center gap-2.5">
              {Icon && (
                <div className="p-1.5 rounded-lg bg-white/80 shadow-xs shrink-0">
                  <Icon className={`h-4 w-4 ${config.iconColor}`} />
                </div>
              )}
              <p className="text-xs text-muted-foreground leading-snug">
                {description}
              </p>
            </div>
          )}

          {children && <div className="w-full">{children}</div>}

          {onCreateNew && (
            <Button
              onClick={onCreateNew}
              disabled={isProcessingAction}
              className={`${config.buttonBg} text-white shadow-sm transition-colors w-full h-11 text-sm font-medium`}
            >
              <Plus className="h-4 w-4 mr-1.5" />
              {createButtonText}
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`${config.bgGradient} ${config.borderColor} border rounded-xl p-6 mb-6 shadow-sm`}>
      <div className="flex flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="p-2 rounded-lg bg-white/70 shadow-sm flex-shrink-0">
              <Icon className={`h-8 w-8 ${config.iconColor}`} />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h1 className={`text-3xl font-bold ${config.titleColor} leading-tight`}>
              {title}
            </h1>
            {description && (
              <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                {description}
              </p>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-3 flex-row">
          {children && <div>{children}</div>}
          {onCreateNew && (
            <Button 
              onClick={onCreateNew}
              disabled={isProcessingAction}
              className={`${config.buttonBg} text-white shadow-sm transition-colors h-10`}
              size="default"
            >
              <Plus className="h-4 w-4 mr-2" />
              {createButtonText}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ColoredPageHeader;
