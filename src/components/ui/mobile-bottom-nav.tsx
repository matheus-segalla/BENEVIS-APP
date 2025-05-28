
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  Home, 
  Package, 
  FileText, 
  User,
  Wallet
} from "lucide-react";

interface BottomNavItemProps {
  icon: React.ReactNode;
  label: string;
  to: string;
  active: boolean;
  badge?: number;
}

const BottomNavItem: React.FC<BottomNavItemProps> = ({ 
  icon, 
  label, 
  to, 
  active, 
  badge 
}) => {
  return (
    <Link
      to={to}
      className={cn(
        "relative flex flex-col items-center justify-center p-2 transition-all duration-200",
        "min-h-[60px] flex-1"
      )}
    >
      <div className={cn(
        "relative flex flex-col items-center gap-1 transition-all duration-200",
        active ? "scale-110" : "scale-100"
      )}>
        <div className={cn(
          "flex h-6 w-6 items-center justify-center transition-colors duration-200",
          active ? "text-primary" : "text-muted-foreground"
        )}>
          {icon}
          {badge && badge > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs text-white font-medium">
              {badge > 9 ? "9+" : badge}
            </span>
          )}
        </div>
        <span className={cn(
          "text-xs font-medium transition-colors duration-200",
          active ? "text-primary" : "text-muted-foreground"
        )}>
          {label}
        </span>
      </div>
      
      {active && (
        <div className="absolute top-0 left-1/2 h-1 w-8 -translate-x-1/2 rounded-b-full bg-primary" />
      )}
    </Link>
  );
};

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { icon: <Home size={20} />, label: "Início", to: "/", active: isActive("/") },
    { icon: <Package size={20} />, label: "Produtos", to: "/produtos", active: isActive("/produtos") },
    { icon: <FileText size={20} />, label: "Pedidos", to: "/pedidos", active: isActive("/pedidos"), badge: 3 },
    { icon: <User size={20} />, label: "Clientes", to: "/clientes", active: isActive("/clientes") },
    { icon: <Wallet size={20} />, label: "Contas", to: "/contas", active: isActive("/contas") },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-border shadow-lg md:hidden">
      <div className="flex">
        {navItems.map((item) => (
          <BottomNavItem
            key={item.label}
            icon={item.icon}
            label={item.label}
            to={item.to}
            active={item.active}
            badge={item.badge}
          />
        ))}
      </div>
      {/* Safe area for devices with home indicator */}
      <div className="h-safe-area-inset-bottom bg-white" />
    </div>
  );
};
