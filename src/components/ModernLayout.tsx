
import React, { useState, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { ModernSidebar } from "@/components/ui/modern-sidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import MobileHeader from "@/components/mobile/MobileHeader";
import MobileBottomNav from "@/components/mobile/MobileBottomNav";

interface DesktopSidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  isCollapsed,
  onToggleCollapse,
}) => (
  <aside
    className={cn(
      "fixed top-0 left-0 z-40 h-[100dvh] transition-[width] duration-200 hidden md:block",
      isCollapsed ? "w-16" : "w-64"
    )}
  >
    <ModernSidebar
      isCollapsed={isCollapsed}
      onToggleCollapse={onToggleCollapse}
    />
  </aside>
);

interface ModernLayoutProps {
  children: React.ReactNode;
}

const ModernLayout: React.FC<ModernLayoutProps> = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const isMobile = useIsMobile();
  const location = useLocation();

  const handleToggleCollapse = useCallback(() => {
    setIsCollapsed((prev) => !prev);
  }, []);

  const getMobilePadding = () => {
    if (location.pathname === "/") {
      return "p-0 pb-[calc(5rem+env(safe-area-inset-bottom,0px))]";
    }
    return "px-3.5 pt-[calc(4.25rem+env(safe-area-inset-top,0px))] pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))]";
  };

  return (
    <div className="flex min-h-[100dvh] bg-gray-50">
      {!isMobile && (
        <DesktopSidebar
          isCollapsed={isCollapsed}
          onToggleCollapse={handleToggleCollapse}
        />
      )}

      {isMobile && <MobileHeader />}

      <main
        className={cn(
          "w-full min-w-0 transition-[margin] duration-200",
          isMobile
            ? getMobilePadding()
            : isCollapsed
              ? "p-6 md:ml-16"
              : "p-6 md:ml-64"
        )}
      >
        {children}
      </main>

      {isMobile && <MobileBottomNav />}
    </div>
  );
};

export default ModernLayout;
