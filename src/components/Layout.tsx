
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Home, User, Package, Wallet, LogOut, FileText, ClipboardList, Menu, X, Database, LineChart, Receipt } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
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
}

const SidebarItem: React.FC<SidebarItemProps> = ({ icon, label, to, active }) => {
  return (
    <Link
      to={to}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all",
        active 
          ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" 
          : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
      )}
    >
      <span className="flex h-6 w-6 items-center justify-center">
        {icon}
      </span>
      <span>{label}</span>
      {active && (
        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-sidebar-accent-foreground" />
      )}
    </Link>
  );
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const { signOut } = useAuth();
  const isActive = (path: string) => location.pathname === path;
  const [drawerOpen, setDrawerOpen] = useState(false);

  const sidebarItems = [
    { icon: <Home size={18} />, label: "Início", to: "/", active: isActive("/") },
    { icon: <Package size={18} />, label: "Produtos", to: "/produtos", active: isActive("/produtos") },
    { icon: <User size={18} />, label: "Clientes", to: "/clientes", active: isActive("/clientes") },
    { icon: <FileText size={18} />, label: "Pedidos", to: "/pedidos", active: isActive("/pedidos") },
    { icon: <Receipt size={18} />, label: "Recibos", to: "/recibos", active: isActive("/recibos") }, // Novo item no menu
    { icon: <Wallet size={18} />, label: "Contas", to: "/contas", active: isActive("/contas") },
    { icon: <LineChart size={18} />, label: "Vendas", to: "/vendas", active: isActive("/vendas") },
    { icon: <ClipboardList size={18} />, label: "Orçamentos", to: "/orcamentos", active: isActive("/orcamentos") },
    // Add separator as a special item type
    { separator: true },
    // Add Backup menu item
    { icon: <Database size={18} />, label: "Backup e Restauração", to: "/backup", active: isActive("/backup") },
  ];

  const SidebarContent = () => (
    <div className="h-full flex flex-col px-2 py-6 overflow-y-auto bg-sidebar">
      <div className="flex items-center justify-between mb-6 px-3">
        <h1 className="text-2xl font-heading font-bold text-sidebar-foreground">
          BENEVIS
        </h1>
        <Button
          variant="ghost"
          size="icon"
          onClick={signOut}
          className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <LogOut size={18} />
        </Button>
      </div>
      <div className="px-2 py-2">
        <div className="space-y-1.5">
          {sidebarItems.map((item, index) => (
            item.separator ? (
              <div key={`separator-${index}`} className="my-2 border-t border-gray-200"></div>
            ) : (
              <SidebarItem
                key={item.label}
                icon={item.icon}
                label={item.label}
                to={item.to}
                active={item.active}
              />
            )
          ))}
        </div>
      </div>
      
      <div className="mt-auto text-center text-xs text-sidebar-foreground/70 py-4">
        Sistema de Gerenciamento <br /> BENEVIS © {new Date().getFullYear()}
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
            className="fixed top-4 left-4 z-30 bg-white dark:bg-gray-800"
          >
            <Menu size={20} />
          </Button>
        </DrawerTrigger>
        <DrawerContent className="h-[90%]">
          <div className="relative h-full">
            <DrawerClose className="absolute right-4 top-4">
              <Button variant="ghost" size="icon">
                <X size={18} />
              </Button>
            </DrawerClose>
            <SidebarContent />
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      <DesktopSidebar />
      <MobileDrawer />
      <div className="p-6 md:ml-64 w-full max-w-screen">
        {children}
      </div>
    </div>
  );
};

export default Layout;
