
import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { ModernSidebar } from "@/components/ui/modern-sidebar";
import { MobileBottomNav } from "@/components/ui/mobile-bottom-nav";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
} from "@/components/ui/drawer";

interface ModernLayoutProps {
  children: React.ReactNode;
}

const ModernLayout: React.FC<ModernLayoutProps> = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isMobile = useIsMobile();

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

  // Mobile drawer
  const MobileDrawer = () => (
    <div className="block md:hidden">
      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerTrigger asChild>
          <Button 
            variant="outline" 
            size="icon" 
            className="fixed top-4 left-4 z-30 bg-white dark:bg-gray-800 h-11 w-11 shadow-lg"
          >
            <Menu size={20} />
          </Button>
        </DrawerTrigger>
        <DrawerContent className="h-[90%]">
          <ModernSidebar
            isCollapsed={false}
            onToggleCollapse={() => {}}
            onClose={() => setDrawerOpen(false)}
            className="h-full"
          />
        </DrawerContent>
      </Drawer>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DesktopSidebar />
      <MobileDrawer />
      
      <div className={cn(
        "w-full transition-all duration-300",
        isMobile 
          ? "p-4 pt-16 pb-20" // Extra padding for mobile nav
          : isCollapsed 
            ? "p-6 md:ml-16" 
            : "p-6 md:ml-64"
      )}>
        {children}
      </div>
      
      {isMobile && <MobileBottomNav />}
    </div>
  );
};

export default ModernLayout;
