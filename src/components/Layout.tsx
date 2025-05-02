
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Home, User, Package, Wallet, LogOut, FileText, ClipboardList, Menu, X } from "lucide-react";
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
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-construction-100",
        active ? "bg-construction-100 text-construction-800 font-semibold" : "text-gray-500"
      )}
    >
      {icon}
      <span>{label}</span>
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
    { icon: <Wallet size={18} />, label: "Contas", to: "/contas", active: isActive("/contas") },
    { icon: <FileText size={18} />, label: "Vendas", to: "/vendas", active: isActive("/vendas") },
    { icon: <ClipboardList size={18} />, label: "Orçamentos", to: "/orcamentos", active: isActive("/orcamentos") },
  ];

  const SidebarContent = () => (
    <div className="h-full px-3 py-6 overflow-y-auto">
      <div className="flex items-center justify-between mb-8 px-2">
        <h1 className="text-xl font-bold text-construction-800">BENEVIS</h1>
        <Button
          variant="ghost"
          size="icon"
          onClick={signOut}
          className="hover:bg-red-100 hover:text-red-700"
        >
          <LogOut size={18} />
        </Button>
      </div>
      <nav className="space-y-1.5">
        {sidebarItems.map((item, index) => (
          <SidebarItem
            key={index}
            icon={item.icon}
            label={item.label}
            to={item.to}
            active={item.active}
          />
        ))}
      </nav>
    </div>
  );

  // Desktop sidebar
  const DesktopSidebar = () => (
    <aside className="fixed top-0 left-0 z-40 w-64 h-screen transition-transform bg-white border-r shadow-sm hidden md:block">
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
            className="fixed top-4 left-4 z-30"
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
