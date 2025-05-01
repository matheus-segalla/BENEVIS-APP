
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Home, User, Package, Wallet, LogOut, FileText, ClipboardList } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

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

  return (
    <div className="flex min-h-screen">
      <aside className="fixed top-0 left-0 z-40 w-64 h-screen transition-transform bg-white border-r shadow-sm">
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
            <SidebarItem
              icon={<Home size={18} />}
              label="Início"
              to="/"
              active={isActive("/")}
            />
            <SidebarItem
              icon={<Package size={18} />}
              label="Produtos"
              to="/produtos"
              active={isActive("/produtos")}
            />
            <SidebarItem
              icon={<User size={18} />}
              label="Clientes"
              to="/clientes"
              active={isActive("/clientes")}
            />
            <SidebarItem
              icon={<FileText size={18} />}
              label="Pedidos"
              to="/pedidos"
              active={isActive("/pedidos")}
            />
            <SidebarItem
              icon={<Wallet size={18} />}
              label="Contas"
              to="/contas"
              active={isActive("/contas")}
            />
            <SidebarItem
              icon={<FileText size={18} />}
              label="Vendas"
              to="/vendas"
              active={isActive("/vendas")}
            />
            <SidebarItem
              icon={<ClipboardList size={18} />}
              label="Orçamentos"
              to="/orcamentos"
              active={isActive("/orcamentos")}
            />

          </nav>
        </div>
      </aside>

      <div className="p-6 ml-64 w-full max-w-screen">
        {children}
      </div>
    </div>
  );
};

export default Layout;
