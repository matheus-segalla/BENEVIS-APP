import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Home, ShoppingCart, User, Package, FileText, Wallet, LogOut } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { Button } from "./ui/button";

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
            <h1 className="text-xl font-bold text-construction-800">ConstroShop</h1>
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
              icon={<ShoppingCart size={18} />}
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
            <div className="pt-4">
              <Button
                variant="ghost"
                className="w-full justify-start"
                onClick={() => signOut()}
              >
                <LogOut size={18} className="mr-2" />
                Sair
              </Button>
            </div>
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
