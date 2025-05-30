
import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { ModernSidebar } from "@/components/ui/modern-sidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import MobileHeader from "@/components/mobile/MobileHeader";

interface ModernLayoutProps {
  children: React.ReactNode;
}

const ModernLayout: React.FC<ModernLayoutProps> = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const isMobile = useIsMobile();
  const location = useLocation();

  const handleToggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  // Desktop sidebar
  const DesktopSidebar = () => (
    <aside className={cn(
      "fixed top-0 left-0 z-40 h-screen transition-all duration-300 hidden md:block",
      isCollapsed ? "w-16" : "w-64"
    )}>
      <ModernSidebar
        isCollapsed={isCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />
    </aside>
  );

  // Calcular padding mobile baseado na rota
  const getMobilePadding = () => {
    if (location.pathname === "/") {
      return "p-0"; // Tela inicial sem padding
    }
    return "p-4 pt-20"; // Outras páginas com padding top maior para o header (80px)
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar apenas no desktop */}
      {!isMobile && <DesktopSidebar />}
      
      {/* Header móvel com botão voltar */}
      {isMobile && <MobileHeader />}
      
      <div className={cn(
        "w-full transition-all duration-300",
        isMobile 
          ? getMobilePadding()
          : isCollapsed 
            ? "p-6 md:ml-16" 
            : "p-6 md:ml-64"
      )}>
        {children}
      </div>
    </div>
  );
};

export default ModernLayout;
