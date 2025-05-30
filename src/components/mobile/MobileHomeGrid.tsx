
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
  BarChart 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const MobileHomeGrid = () => {
  const navigate = useNavigate();

  const menuItems = [
    {
      title: "Produtos",
      icon: Package,
      path: "/produtos",
      theme: "construction",
      description: "Gerenciar produtos"
    },
    {
      title: "Clientes",
      icon: User,
      path: "/clientes",
      theme: "customers",
      description: "Cadastro de clientes"
    },
    {
      title: "Pedidos",
      icon: FileText,
      path: "/pedidos",
      theme: "orders",
      description: "Criar pedidos"
    },
    {
      title: "Recibos",
      icon: Receipt,
      path: "/recibos",
      theme: "receipt",
      description: "Emitir recibos"
    },
    {
      title: "Contas",
      icon: Wallet,
      path: "/contas",
      theme: "accounts",
      description: "Contas a receber"
    },
    {
      title: "Vendas",
      icon: LineChart,
      path: "/vendas",
      theme: "sales",
      description: "Registrar vendas"
    },
    {
      title: "Orçamentos",
      icon: ClipboardList,
      path: "/orcamentos",
      theme: "budget",
      description: "Criar orçamentos"
    },
    {
      title: "Dashboard",
      icon: BarChart,
      path: "/",
      theme: "benevis",
      description: "Relatórios",
      action: "dashboard"
    }
  ];

  const getThemeClasses = (theme: string) => {
    const themes = {
      construction: "bg-gradient-to-br from-construction-500 to-construction-600 text-white shadow-lg hover:shadow-xl",
      customers: "bg-gradient-to-br from-customers-500 to-customers-600 text-white shadow-lg hover:shadow-xl",
      orders: "bg-gradient-to-br from-orders-500 to-orders-600 text-white shadow-lg hover:shadow-xl",
      receipt: "bg-gradient-to-br from-receipt-500 to-receipt-600 text-white shadow-lg hover:shadow-xl",
      accounts: "bg-gradient-to-br from-accounts-500 to-accounts-600 text-white shadow-lg hover:shadow-xl",
      sales: "bg-gradient-to-br from-sales-500 to-sales-600 text-white shadow-lg hover:shadow-xl",
      budget: "bg-gradient-to-br from-budget-500 to-budget-600 text-white shadow-lg hover:shadow-xl",
      benevis: "bg-gradient-to-br from-benevis-500 to-benevis-600 text-white shadow-lg hover:shadow-xl"
    };
    return themes[theme as keyof typeof themes] || themes.benevis;
  };

  const handleItemClick = (item: typeof menuItems[0]) => {
    if (item.action === "dashboard") {
      // Para dashboard, não navegar, apenas scroll para o dashboard completo
      const dashboardElement = document.getElementById("full-dashboard");
      if (dashboardElement) {
        dashboardElement.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      navigate(item.path);
    }
  };

  return (
    <div className="p-4 min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">BENEVIS</h1>
        <p className="text-gray-600 text-sm">Sistema de Gerenciamento</p>
      </div>
      
      <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Card
              key={item.title}
              className={`
                ${getThemeClasses(item.theme)}
                border-0 cursor-pointer transform transition-all duration-200 
                hover:scale-105 active:scale-95 h-32 flex flex-col items-center 
                justify-center relative overflow-hidden
              `}
              onClick={() => handleItemClick(item)}
            >
              {/* Background pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute -top-2 -right-2 w-16 h-16 bg-white rounded-full" />
                <div className="absolute -bottom-2 -left-2 w-12 h-12 bg-white rounded-full" />
              </div>
              
              {/* Content */}
              <div className="relative z-10 text-center">
                <Icon className="h-8 w-8 mx-auto mb-2" />
                <h3 className="font-semibold text-sm leading-tight">{item.title}</h3>
                <p className="text-xs opacity-90 mt-1">{item.description}</p>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default MobileHomeGrid;
