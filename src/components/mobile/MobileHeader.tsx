
import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const MobileHeader: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Não mostrar header na página inicial
  if (location.pathname === "/") {
    return null;
  }

  const getPageTitle = (pathname: string) => {
    if (pathname.startsWith("/contas/")) return "Detalhes da Conta";
    switch (pathname) {
      case "/home":
        return "Dashboard";
      case "/produtos":
        return "Produtos";
      case "/clientes":
        return "Clientes";
      case "/pedidos":
        return "Pedidos";
      case "/recibos":
        return "Recibos";
      case "/contas":
        return "Contas";
      case "/vendas":
        return "Vendas";
      case "/orcamentos":
        return "Orçamentos";
      default:
        return "BENEVIS";
    }
  };

  const handleBack = () => {
    if (location.pathname.startsWith("/contas/")) {
      navigate("/contas");
      return;
    }
    navigate("/");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-white/95 border-b border-gray-200/90 shadow-xs pt-safe">
      <div className="flex items-center h-14 px-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleBack}
          aria-label="Voltar"
          className="h-11 w-11 rounded-full mr-1 shrink-0 text-gray-700 hover:bg-gray-100"
        >
          <ArrowLeft size={20} />
        </Button>
        <h1 className="text-base font-semibold text-gray-900 truncate">
          {getPageTitle(location.pathname)}
        </h1>
      </div>
    </header>
  );
};

export default MobileHeader;
