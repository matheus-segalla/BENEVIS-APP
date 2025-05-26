
import React from "react";
import { cn } from "@/lib/utils";

type BaseModalFooterProps = {
  children: React.ReactNode;
  theme: "order" | "receipt" | "budget";
  className?: string;
};

const BaseModalFooter: React.FC<BaseModalFooterProps> = ({ children, theme, className }) => {
  const themeClasses = {
    order: "border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100",
    receipt: "border-receipt-200 bg-gradient-to-r from-slate-50 to-receipt-50/70",
    budget: "border-budget-300 bg-gradient-to-r from-gray-50 to-budget-50"
  };

  return (
    <div className={cn(
      "flex-shrink-0 border-t p-4 shadow-inner",
      themeClasses[theme],
      className
    )}>
      {children}
    </div>
  );
};

export default BaseModalFooter;
