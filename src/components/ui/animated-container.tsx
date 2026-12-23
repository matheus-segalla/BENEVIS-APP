
import React from "react";
import { cn } from "@/lib/utils";

interface AnimatedContainerProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

const AnimatedContainer = ({
  children,
  className,
}: AnimatedContainerProps) => {
  return <div className={cn("overflow-visible", className)}>{children}</div>;
};

export { AnimatedContainer };
