import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Home,
  FileText,
  Wallet,
  Receipt,
  LayoutGrid,
  Package,
  User,
  ClipboardList,
  LineChart,
  BarChart3,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

const primaryItems = [
  { label: "Início", to: "/", icon: Home, match: (p: string) => p === "/" },
  {
    label: "Pedidos",
    to: "/pedidos",
    icon: FileText,
    match: (p: string) => p.startsWith("/pedidos"),
  },
  {
    label: "Contas",
    to: "/contas",
    icon: Wallet,
    match: (p: string) => p.startsWith("/contas"),
  },
  {
    label: "Recibos",
    to: "/recibos",
    icon: Receipt,
    match: (p: string) => p.startsWith("/recibos"),
  },
];

const moreItems = [
  {
    label: "Produtos",
    description: "Catálogo e preços",
    to: "/produtos",
    icon: Package,
    color: "bg-construction-50 text-construction-600",
  },
  {
    label: "Clientes",
    description: "Cadastro e contatos",
    to: "/clientes",
    icon: User,
    color: "bg-customers-50 text-customers-600",
  },
  {
    label: "Orçamentos",
    description: "Propostas e validades",
    to: "/orcamentos",
    icon: ClipboardList,
    color: "bg-budget-50 text-budget-600",
  },
  {
    label: "Vendas",
    description: "Registro diário",
    to: "/vendas",
    icon: LineChart,
    color: "bg-sales-50 text-sales-600",
  },
  {
    label: "Dashboard",
    description: "Relatórios e gráficos",
    to: "/home",
    icon: BarChart3,
    color: "bg-benevis-50 text-benevis-600",
  },
];

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();
  const { signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const isMoreActive = moreItems.some((item) =>
    location.pathname.startsWith(item.to)
  );

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white/95 border-t border-gray-200/90 shadow-[0_-2px_10px_rgba(0,0,0,0.04)] pb-safe"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
        {primaryItems.map((item) => {
          const Icon = item.icon;
          const active = item.match(location.pathname);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 rounded-lg transition-colors duration-150 active:scale-95 min-h-[44px]",
                active
                  ? "text-primary font-semibold"
                  : "text-gray-500 hover:text-gray-800"
              )}
            >
              <Icon className={cn("h-5 w-5", active && "stroke-[2.4]")} />
              <span className="text-[11px] leading-tight">{item.label}</span>
            </Link>
          );
        })}

        <Drawer open={menuOpen} onOpenChange={setMenuOpen}>
          <DrawerTrigger asChild>
            <button
              type="button"
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 rounded-lg transition-colors duration-150 active:scale-95 min-h-[44px]",
                isMoreActive
                  ? "text-primary font-semibold"
                  : "text-gray-500 hover:text-gray-800"
              )}
            >
              <LayoutGrid
                className={cn("h-5 w-5", isMoreActive && "stroke-[2.4]")}
              />
              <span className="text-[11px] leading-tight">Mais</span>
            </button>
          </DrawerTrigger>

          <DrawerContent className="pb-safe">
            <DrawerHeader className="pb-2 text-left">
              <DrawerTitle className="text-base font-semibold text-gray-900">
                Mais módulos
              </DrawerTitle>
            </DrawerHeader>

            <div className="px-4 pb-4 space-y-2">
              <div className="grid grid-cols-2 gap-2.5">
                {moreItems.map((item) => {
                  const Icon = item.icon;
                  const active = location.pathname.startsWith(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-xl border transition-colors active:scale-[0.98] min-h-[56px]",
                        active
                          ? "border-primary/40 bg-primary/5"
                          : "border-gray-200 bg-white hover:bg-gray-50"
                      )}
                    >
                      <div
                        className={cn(
                          "h-10 w-10 rounded-lg flex items-center justify-center shrink-0",
                          item.color
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {item.label}
                        </p>
                        <p className="text-[11px] text-gray-500 truncate">
                          {item.description}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  signOut();
                }}
                className="w-full flex items-center justify-center gap-2 mt-2 py-3 min-h-[44px] rounded-xl border border-red-200 bg-red-50/70 text-red-600 text-sm font-medium active:scale-[0.99]"
              >
                <LogOut className="h-4 w-4" />
                Sair da conta
              </button>
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    </nav>
  );
};

export default MobileBottomNav;
