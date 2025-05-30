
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
}

const ModernSidebarItem: React.FC<ModernSidebarItemProps> = ({ 
  icon, 
  label, 
  to, 
  active, 
  badge,
  onClick 
}) => {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        "group relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 touch-none",
        active 
          ? "bg-white/95 text-gray-900 shadow-lg scale-[1.02] border border-gray-200/50" 
          : "text-gray-300 hover:bg-white/5 hover:text-white hover:scale-[1.01] border border-transparent",
        "min-h-[48px]"
      )}
    >
      <span className={cn(
        "flex h-6 w-6 items-center justify-center flex-shrink-0 transition-transform duration-200",
        active ? "scale-110 text-gray-700" : "group-hover:scale-110"
      )}>
        {icon}
      </span>
      <span className="truncate">{label}</span>
      
      {badge && badge > 0 && (
        <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white font-medium">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
      
      {active && (
        <div className="absolute -right-1 top-1/2 h-8 w-1 -translate-y-1/2 rounded-l-full bg-white/80" />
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
  
  const isActive = (path: string) => location.pathname === path;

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

  return (
    <div className={cn(
      "h-full flex flex-col bg-gradient-to-b from-gray-800 via-gray-850 to-gray-900 text-white shadow-2xl border-r border-gray-700/50",
      "transition-all duration-300 ease-in-out backdrop-blur-sm",
      isCollapsed ? "w-16" : "w-64",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700/50 bg-gray-800/50">
        {!isCollapsed && (
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center shadow-inner border border-gray-600/30">
              <span className="text-lg font-bold text-gray-100">B</span>
            </div>
            <h1 className="text-xl font-heading font-bold text-gray-100">
              BENEVIS
            </h1>
          </div>
        )}
        
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleCollapse}
          className="text-gray-300 hover:bg-gray-700/50 hover:text-white h-8 w-8 transition-colors duration-200"
        >
          {isCollapsed ? <Menu size={18} /> : <ChevronLeft size={18} />}
        </Button>
        
        {isMobile && onClose && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-gray-300 hover:bg-gray-700/50 hover:text-white h-8 w-8 md:hidden transition-colors duration-200"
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
              label={isCollapsed ? "" : item.label}
              to={item.to}
              active={item.active}
              badge={undefined}
              onClick={onClose}
            />
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-700/50 p-4 space-y-3 bg-gray-800/30">
        <Button
          variant="ghost"
          onClick={signOut}
          className={cn(
            "w-full justify-start text-gray-300 hover:bg-gray-700/50 hover:text-white transition-all duration-200",
            isCollapsed ? "px-0 justify-center" : "gap-3"
          )}
        >
          <LogOut size={20} />
          {!isCollapsed && "Sair"}
        </Button>
        
        {!isCollapsed && (
          <div className="text-center text-xs text-gray-400 space-y-2">
            <div>© {new Date().getFullYear()} BENEVIS</div>
            <ConnectionStatusIndicator />
          </div>
        )}
      </div>
    </div>
  );
};
