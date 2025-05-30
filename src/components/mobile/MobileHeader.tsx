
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

  // Mapear rotas para títulos
  const getPageTitle = (pathname: string) => {
    switch (pathname) {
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
    navigate("/");
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="flex items-center h-14 px-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleBack}
          className="h-10 w-10 rounded-full mr-3"
        >
          <ArrowLeft size={20} />
        </Button>
        <h1 className="text-lg font-semibold text-gray-800">
          {getPageTitle(location.pathname)}
        </h1>
      </div>
    </div>
  );
};

export default MobileHeader;
