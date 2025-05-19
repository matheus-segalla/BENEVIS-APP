
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { DataProvider } from "@/context/DataContext";
import { PrintProvider } from "@/context/PrintContext";
import { TooltipProvider } from "@/components/ui/tooltip";
import BackupSystemInitializer from "@/components/system/BackupSystemInitializer";

// Páginas
import Index from "./pages/Index";
import Products from "./pages/Products";
import Customers from "./pages/Customers";
import Orders from "./pages/Orders";
import Orcamentos from "./pages/Orcamentos";
import Accounts from "./pages/Accounts";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import Sales from "./pages/Sales";
import Receipts from "./pages/Receipts"; 
import BackupPage from "./pages/Backup";

// Configuração do cliente QueryClient
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutos
      gcTime: 1000 * 60 * 30, // 30 minutos (anteriormente cacheTime)
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <DataProvider>
        <PrintProvider>
          <TooltipProvider>
            <BackupSystemInitializer />
            <Router>
              <Routes>
                {/* Rotas públicas */}
                <Route path="/auth" element={<Auth />} />
                
                {/* Rotas protegidas */}
                <Route path="/" element={<Index />} />
                <Route path="/produtos" element={<Products />} />
                <Route path="/clientes" element={<Customers />} />
                <Route path="/pedidos" element={<Orders />} />
                <Route path="/orcamentos" element={<Orcamentos />} />
                <Route path="/contas" element={<Accounts />} />
                <Route path="/contas/:id" element={<Accounts />} />
                <Route path="/vendas" element={<Sales />} />
                <Route path="/recibos" element={<Receipts />} />
                <Route path="/backup" element={<BackupPage />} />
                
                {/* Página 404 */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Router>
            
            {/* Toasts de notificações */}
            <Toaster position="top-right" richColors closeButton />
          </TooltipProvider>
        </PrintProvider>
      </DataProvider>
      
      {/* DevTools apenas no ambiente de desenvolvimento */}
      {process.env.NODE_ENV === "development" && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}

export default App;
