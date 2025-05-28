
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Home, User, Package, Wallet, LogOut, FileText, ClipboardList, Menu, X, LineChart, Receipt } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { ConnectionStatusIndicator } from "@/components/ui/connection-status-indicator";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
} from "@/components/ui/drawer";

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  to: string;
  active: boolean;
  onClick?: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ icon, label, to, active, onClick }) => {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-all touch-none",
        active 
          ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" 
          : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
        "min-h-[44px]" // Touch-friendly height
      )}
    >
      <span className="flex h-6 w-6 items-center justify-center flex-shrink-0">
        {icon}
      </span>
      <span className="truncate">{label}</span>
      {active && (
        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-sidebar-accent-foreground flex-shrink-0" />
      )}
    </Link>
  );
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const { signOut } = useAuth();
  const isActive = (path: string) => location.pathname === path;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isMobile = useIsMobile();

  const sidebarItems = [
    { icon: <Home size={20} />, label: "Início", to: "/", active: isActive("/") },
    { icon: <Package size={20} />, label: "Produtos", to: "/produtos", active: isActive("/produtos") },
    { icon: <User size={20} />, label: "Clientes", to: "/clientes", active: isActive("/clientes") },
    { icon: <FileText size={20} />, label: "Pedidos", to: "/pedidos", active: isActive("/pedidos") },
    { icon: <Receipt size={20} />, label: "Recibos", to: "/recibos", active: isActive("/recibos") },
    { icon: <Wallet size={20} />, label: "Contas", to: "/contas", active: isActive("/contas") },
    { icon: <LineChart size={20} />, label: "Vendas", to: "/vendas", active: isActive("/vendas") },
    { icon: <ClipboardList size={20} />, label: "Orçamentos", to: "/orcamentos", active: isActive("/orcamentos") },
  ];

  const SidebarContent = ({ onItemClick }: { onItemClick?: () => void }) => (
    <div className="h-full flex flex-col px-2 py-6 overflow-y-auto bg-sidebar">
      <div className="flex items-center justify-between mb-6 px-3">
        <h1 className="text-2xl font-heading font-bold text-sidebar-foreground">
          BENEVIS
        </h1>
        <Button
          variant="ghost"
          size="icon"
          onClick={signOut}
          className={cn(
            "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            isMobile && "h-11 w-11" // Larger touch target on mobile
          )}
        >
          <LogOut size={20} />
        </Button>
      </div>
      <div className="px-2 py-2">
        <div className="space-y-1">
          {sidebarItems.map((item, index) => (
            <SidebarItem
              key={item.label}
              icon={item.icon}
              label={item.label}
              to={item.to}
              active={item.active}
              onClick={onItemClick}
            />
          ))}
        </div>
      </div>
      
      <div className="mt-auto text-center text-xs text-sidebar-foreground/70 py-4 flex flex-col items-center gap-2">
        <div>Sistema de Gerenciamento <br /> BENEVIS © {new Date().getFullYear()}</div>
        <ConnectionStatusIndicator />
      </div>
    </div>
  );

  // Desktop sidebar
  const DesktopSidebar = () => (
    <aside className="fixed top-0 left-0 z-40 w-64 h-screen transition-transform border-r shadow-sm hidden md:block bg-sidebar">
      <SidebarContent />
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
          <div className="relative h-full">
            <DrawerClose className="absolute right-4 top-4 z-10">
              <Button variant="ghost" size="icon" className="h-11 w-11">
                <X size={20} />
              </Button>
            </DrawerClose>
            <SidebarContent onItemClick={() => setDrawerOpen(false)} />
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      <DesktopSidebar />
      <MobileDrawer />
      <div className={cn(
        "w-full max-w-screen transition-all duration-300",
        isMobile ? "p-4 pt-16" : "p-6 md:ml-64" // Different padding for mobile
      )}>
        {children}
      </div>
    </div>
  );
};

export default Layout;
