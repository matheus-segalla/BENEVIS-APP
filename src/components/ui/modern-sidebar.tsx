
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  Home, 
  User, 
  Package, 
  Wallet, 
  LogOut, 
  FileText, 
  ClipboardList, 
  Menu, 
  X, 
  LineChart, 
  Receipt,
  ChevronLeft
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { ConnectionStatusIndicator } from "@/components/ui/connection-status-indicator";
import { useIsMobile } from "@/hooks/use-mobile";

interface ModernSidebarItemProps {
  icon: React.ReactNode;
  label: string;
  to: string;
  active: boolean;
  badge?: number;
  onClick?: () => void;
  isCollapsed: boolean;
  themeColor: string;
}

const ModernSidebarItem: React.FC<ModernSidebarItemProps> = ({ 
  icon, 
  label, 
  to, 
  active, 
  badge,
  onClick,
  isCollapsed,
  themeColor
}) => {
  const getThemeClasses = (themeColor: string, isActive: boolean) => {
    if (isActive) {
      const themes = {
        benevis: "bg-benevis-50 text-benevis-700 border-l-4 border-benevis-500",
        construction: "bg-construction-50 text-construction-700 border-l-4 border-construction-500",
        customers: "bg-customers-50 text-customers-700 border-l-4 border-customers-500",
        orders: "bg-orders-50 text-orders-700 border-l-4 border-orders-500",
        receipt: "bg-receipt-50 text-receipt-700 border-l-4 border-receipt-500",
        accounts: "bg-accounts-50 text-accounts-700 border-l-4 border-accounts-500",
        sales: "bg-sales-50 text-sales-700 border-l-4 border-sales-500",
        budget: "bg-budget-50 text-budget-700 border-l-4 border-budget-500"
      };
      return themes[themeColor as keyof typeof themes] || themes.benevis;
    }
    return "text-gray-600 hover:bg-gray-50 hover:text-gray-900 border border-transparent";
  };

  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        "group relative flex items-center rounded-xl text-sm font-medium transition-all duration-200 touch-none min-h-[48px]",
        isCollapsed ? "justify-center px-2 py-3" : "gap-3 px-4 py-3",
        getThemeClasses(themeColor, active),
        active 
          ? "shadow-sm scale-[1.02]" 
          : "hover:scale-[1.01]"
      )}
    >
      <span className={cn(
        "flex items-center justify-center flex-shrink-0 transition-transform duration-200",
        isCollapsed ? "h-6 w-6" : "h-6 w-6",
        active ? "scale-110" : "group-hover:scale-110"
      )}>
        {icon}
      </span>
      
      {!isCollapsed && (
        <>
          <span className="truncate">{label}</span>
          
          {badge && badge > 0 && (
            <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white font-medium">
              {badge > 99 ? "99+" : badge}
            </span>
          )}
        </>
      )}
      
      {active && !isCollapsed && (
        <div className="absolute -right-1 top-1/2 h-8 w-1 -translate-y-1/2 rounded-l-full bg-current opacity-60" />
      )}
    </Link>
  );
};

interface ModernSidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onClose?: () => void;
  className?: string;
}

export const ModernSidebar: React.FC<ModernSidebarProps> = ({
  isCollapsed,
  onToggleCollapse,
  onClose,
  className
}) => {
  const location = useLocation();
  const { signOut } = useAuth();
  const isMobile = useIsMobile();
  
  const isActive = (path: string) => {
    if (path === "/home") {
      return location.pathname === "/" || location.pathname === "/home";
    }
    return location.pathname === path;
  };

  // Mapeamento de rotas para temas
  const getRouteTheme = (path: string): string => {
    const routeThemes: Record<string, string> = {
      "/": "benevis",
      "/home": "benevis",
      "/produtos": "construction",
      "/clientes": "customers",
      "/pedidos": "orders",
      "/recibos": "receipt",
      "/contas": "accounts",
      "/vendas": "sales",
      "/orcamentos": "budget"
    };
    return routeThemes[path] || "benevis";
  };

  const sidebarItems = [
    { icon: <Home size={20} />, label: "Início", to: "/home", active: isActive("/home") },
    { icon: <Package size={20} />, label: "Produtos", to: "/produtos", active: isActive("/produtos") },
    { icon: <User size={20} />, label: "Clientes", to: "/clientes", active: isActive("/clientes") },
    { icon: <FileText size={20} />, label: "Pedidos", to: "/pedidos", active: isActive("/pedidos") },
    { icon: <Receipt size={20} />, label: "Recibos", to: "/recibos", active: isActive("/recibos") },
    { icon: <Wallet size={20} />, label: "Contas", to: "/contas", active: isActive("/contas") },
    { icon: <LineChart size={20} />, label: "Vendas", to: "/vendas", active: isActive("/vendas") },
    { icon: <ClipboardList size={20} />, label: "Orçamentos", to: "/orcamentos", active: isActive("/orcamentos") },
  ];

  return (
    <div className={cn(
      "h-full flex flex-col bg-gradient-to-b from-white via-gray-50/30 to-gray-50/50 text-gray-900 shadow-xl border-r border-gray-200",
      "transition-all duration-300 ease-in-out",
      isCollapsed ? "w-16" : "w-64",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gradient-to-r from-gray-50/50 to-gray-50/30 backdrop-blur-sm">
        {!isCollapsed && (
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-sm border border-blue-200">
              <span className="text-lg font-bold text-white">B</span>
            </div>
            <h1 className="text-xl font-heading font-bold text-gray-800">
              BENEVIS
            </h1>
          </div>
        )}
        
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleCollapse}
          className="text-gray-500 hover:bg-gray-100 hover:text-gray-700 h-8 w-8 transition-colors duration-200"
        >
          {isCollapsed ? <Menu size={18} /> : <ChevronLeft size={18} />}
        </Button>
        
        {isMobile && onClose && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-gray-500 hover:bg-gray-100 hover:text-gray-700 h-8 w-8 md:hidden transition-colors duration-200"
          >
            <X size={18} />
          </Button>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-4">
        <div className="space-y-2 px-3">
          {sidebarItems.map((item, index) => (
            <ModernSidebarItem
              key={item.label}
              icon={item.icon}
              label={item.label}
              to={item.to}
              active={item.active}
              badge={undefined}
              onClick={onClose}
              isCollapsed={isCollapsed}
              themeColor={getRouteTheme(item.to)}
            />
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-100 p-4 space-y-3 bg-gradient-to-r from-gray-50/30 to-gray-50/50 backdrop-blur-sm">
        <Button
          variant="ghost"
          onClick={signOut}
          className={cn(
            "w-full text-gray-600 hover:bg-gray-100 hover:text-gray-800 transition-all duration-200",
            isCollapsed ? "px-0 justify-center" : "justify-start gap-3"
          )}
        >
          <LogOut size={20} />
          {!isCollapsed && "Sair"}
        </Button>
        
        {!isCollapsed && (
          <div className="text-center text-xs text-gray-500 space-y-2">
            <div>© {new Date().getFullYear()} BENEVIS</div>
            <ConnectionStatusIndicator />
          </div>
        )}
      </div>
    </div>
  );
};
