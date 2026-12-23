
import React from "react";
import { cn } from "@/lib/utils";

interface PullToRefreshProps {
  onRefresh: () => Promise<void> | void;
  children: React.ReactNode;
  className?: string;
  threshold?: number;
}

/**
 * Wrapper leve compatível com Safari iOS: evita interceptar touchmove passivo
 * (que causava travamentos no scroll nativo e re-renders a 60fps).
 */
const PullToRefresh: React.FC<PullToRefreshProps> = ({
  children,
  className,
}) => {
  return <div className={cn("relative", className)}>{children}</div>;
};

export { PullToRefresh };
