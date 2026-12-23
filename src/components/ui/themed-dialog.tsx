import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
type ColorTheme = "construction" | "orders" | "accounts" | "receipt" | "budget" | "sales" | "customers" | "dashboard";
interface ThemedDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  theme: ColorTheme;
  title: string;
  description?: string;
  icon?: LucideIcon;
  children: React.ReactNode;
  className?: string;
}
const themeConfig = {
  construction: {
    headerBg: "bg-gradient-to-r from-construction-50 to-construction-100",
    borderColor: "border-construction-200",
    titleColor: "text-construction-800",
    iconColor: "text-construction-600",
    iconBg: "bg-construction-100"
  },
  orders: {
    headerBg: "bg-gradient-to-r from-orders-50 to-orders-100",
    borderColor: "border-orders-200",
    titleColor: "text-orders-800",
    iconColor: "text-orders-600",
    iconBg: "bg-orders-100"
  },
  accounts: {
    headerBg: "bg-gradient-to-r from-accounts-50 to-accounts-100",
    borderColor: "border-accounts-200",
    titleColor: "text-accounts-800",
    iconColor: "text-accounts-600",
    iconBg: "bg-accounts-100"
  },
  receipt: {
    headerBg: "bg-gradient-to-r from-receipt-50 to-receipt-100",
    borderColor: "border-receipt-200",
    titleColor: "text-receipt-800",
    iconColor: "text-receipt-600",
    iconBg: "bg-receipt-100"
  },
  budget: {
    headerBg: "bg-gradient-to-r from-budget-50 to-budget-100",
    borderColor: "border-budget-200",
    titleColor: "text-budget-800",
    iconColor: "text-budget-600",
    iconBg: "bg-budget-100"
  },
  sales: {
    headerBg: "bg-gradient-to-r from-sales-50 to-sales-100",
    borderColor: "border-sales-200",
    titleColor: "text-sales-800",
    iconColor: "text-sales-600",
    iconBg: "bg-sales-100"
  },
  customers: {
    headerBg: "bg-gradient-to-r from-customers-50 to-customers-100",
    borderColor: "border-customers-200",
    titleColor: "text-customers-800",
    iconColor: "text-customers-600",
    iconBg: "bg-customers-100"
  },
  dashboard: {
    headerBg: "bg-gradient-to-r from-primary/5 to-accent/5",
    borderColor: "border-primary/20",
    titleColor: "text-primary",
    iconColor: "text-primary",
    iconBg: "bg-primary/10"
  }
};
const ThemedDialog: React.FC<ThemedDialogProps> = ({
  open,
  onOpenChange,
  theme,
  title,
  description,
  icon: Icon,
  children,
  className
}) => {
  const config = themeConfig[theme];
  return <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("p-0 overflow-hidden flex flex-col gap-0 max-h-[90dvh]", config.borderColor, className)}>
        {/* Themed Header */}
        <div className={cn("p-4 sm:p-6 pr-12 border-b shrink-0", config.headerBg, config.borderColor)}>
          <DialogHeader className="text-left">
            <div className="flex items-center gap-3">
              {Icon && <div className={cn("p-2 rounded-lg shadow-sm flex-shrink-0", config.iconBg)}>
                  <Icon className={cn("h-5 w-5", config.iconColor)} />
                </div>}
              <div className="min-w-0 flex-1">
                <DialogTitle className={cn("text-lg sm:text-xl font-semibold", config.titleColor)}>
                  {title}
                </DialogTitle>
                {description && <DialogDescription className="text-muted-foreground mt-0.5 text-xs sm:text-sm">
                    {description}
                  </DialogDescription>}
              </div>
            </div>
          </DialogHeader>
        </div>
        
        {/* Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain scroll-touch p-4 sm:p-6">
          {children}
        </div>
      </DialogContent>
    </Dialog>;
};
export default ThemedDialog;
export type { ColorTheme };