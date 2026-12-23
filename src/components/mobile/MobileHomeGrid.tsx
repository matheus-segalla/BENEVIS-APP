
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  User,
  FileText,
  Receipt,
  Wallet,
  LineChart,
  ClipboardList,
  BarChart,
  ChevronRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";

const menuItems = [
  {
    title: "Pedidos",
    icon: FileText,
    path: "/pedidos",
    iconBg: "bg-orders-50 text-orders-600",
    accentBorder: "border-orders-100",
    description: "Criar e gerenciar",
  },
  {
    title: "Contas",
    icon: Wallet,
    path: "/contas",
    iconBg: "bg-accounts-50 text-accounts-600",
    accentBorder: "border-accounts-100",
    description: "Contas a receber",
  },
  {
    title: "Recibos",
    icon: Receipt,
    path: "/recibos",
    iconBg: "bg-receipt-50 text-receipt-600",
    accentBorder: "border-receipt-100",
    description: "Emitir recibos",
  },
  {
    title: "Orçamentos",
    icon: ClipboardList,
    path: "/orcamentos",
    iconBg: "bg-budget-50 text-budget-600",
    accentBorder: "border-budget-100",
    description: "Propostas",
  },
  {
    title: "Produtos",
    icon: Package,
    path: "/produtos",
    iconBg: "bg-construction-50 text-construction-600",
    accentBorder: "border-construction-100",
    description: "Catálogo e preços",
  },
  {
    title: "Clientes",
    icon: User,
    path: "/clientes",
    iconBg: "bg-customers-50 text-customers-600",
    accentBorder: "border-customers-100",
    description: "Cadastro",
  },
  {
    title: "Vendas",
    icon: LineChart,
    path: "/vendas",
    iconBg: "bg-sales-50 text-sales-600",
    accentBorder: "border-sales-100",
    description: "Registrar vendas",
  },
  {
    title: "Dashboard",
    icon: BarChart,
    path: "/home",
    iconBg: "bg-benevis-50 text-benevis-600",
    accentBorder: "border-benevis-100",
    description: "Relatórios",
  },
];

const MobileHomeGrid = () => {
  const navigate = useNavigate();

  return (
    <div className="px-4 pt-[calc(1.25rem+env(safe-area-inset-top,0px))] pb-6 min-h-[100dvh] bg-gray-50">
      <div className="mb-5 flex items-center justify-between max-w-md mx-auto">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center shadow-sm">
            <span className="text-lg font-bold text-white">B</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 leading-tight">
              BENEVIS
            </h1>
            <p className="text-xs text-gray-500">Sistema de Gerenciamento</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Card
              key={item.title}
              role="button"
              tabIndex={0}
              onClick={() => navigate(item.path)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  navigate(item.path);
                }
              }}
              className={`bg-white ${item.accentBorder} border rounded-2xl p-4 cursor-pointer active:scale-[0.97] transition-transform duration-150 shadow-xs flex flex-col justify-between min-h-[116px]`}
            >
              <div className="flex items-start justify-between">
                <div
                  className={`h-11 w-11 rounded-xl flex items-center justify-center ${item.iconBg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <ChevronRight className="h-4 w-4 text-gray-300 mt-1" />
              </div>

              <div className="mt-3">
                <h2 className="font-semibold text-[15px] text-gray-900 leading-snug">
                  {item.title}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5 truncate">
                  {item.description}
                </p>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default MobileHomeGrid;
