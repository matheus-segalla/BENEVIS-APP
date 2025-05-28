
import React, { useState, useRef, useCallback } from "react";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";

interface PullToRefreshProps {
  onRefresh: () => Promise<void> | void;
  children: React.ReactNode;
  className?: string;
  threshold?: number;
}

const PullToRefresh: React.FC<PullToRefreshProps> = ({
  onRefresh,
  children,
  className,
  threshold = 60
}) => {
  const isMobile = useIsMobile();
  const [isPulling, setIsPulling] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const startY = useRef(0);
  const currentY = useRef(0);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (!isMobile || window.scrollY > 0) return;
    startY.current = e.touches[0].clientY;
  }, [isMobile]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isMobile || window.scrollY > 0 || isRefreshing) return;
    
    currentY.current = e.touches[0].clientY;
    const distance = currentY.current - startY.current;
    
    if (distance > 0) {
      e.preventDefault();
      setIsPulling(true);
      setPullDistance(Math.min(distance * 0.5, threshold * 1.5));
    }
  }, [isMobile, threshold, isRefreshing]);

  const handleTouchEnd = useCallback(async () => {
    if (!isMobile || !isPulling) return;
    
    if (pullDistance >= threshold) {
      setIsRefreshing(true);
      try {
        await onRefresh();
      } catch (error) {
        console.error("Refresh failed:", error);
      } finally {
        setIsRefreshing(false);
      }
    }
    
    setIsPulling(false);
    setPullDistance(0);
  }, [isMobile, isPulling, pullDistance, threshold, onRefresh]);

  if (!isMobile) {
    return <div className={className}>{children}</div>;
  }

  const progress = Math.min(pullDistance / threshold, 1);
  const showRefresh = isPulling || isRefreshing;

  return (
    <div
      className={cn("relative", className)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Pull to refresh indicator */}
      <div
        className={cn(
          "absolute top-0 left-0 right-0 flex items-center justify-center transition-all duration-200 overflow-hidden",
          showRefresh ? "h-16" : "h-0"
        )}
        style={{
          transform: `translateY(${isPulling ? pullDistance - threshold : 0}px)`
        }}
      >
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <RefreshCw 
            className={cn(
              "h-4 w-4 transition-transform duration-200",
              isRefreshing && "animate-spin",
              !isRefreshing && `rotate-${Math.floor(progress * 360)}deg`
            )}
          />
          <span>
            {isRefreshing 
              ? "Atualizando..." 
              : progress >= 1 
                ? "Solte para atualizar" 
                : "Puxe para atualizar"
            }
          </span>
        </div>
      </div>

      {/* Content */}
      <div
        style={{
          transform: isPulling ? `translateY(${pullDistance}px)` : undefined,
          transition: isPulling ? "none" : "transform 0.2s ease-out"
        }}
      >
        {children}
      </div>
    </div>
  );
};

export { PullToRefresh };
