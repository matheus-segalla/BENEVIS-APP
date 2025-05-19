import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { DataProvider } from "@/context/DataProvider";
import { PrintProvider } from "@/context/PrintContext";
import BackupSystemInitializer from "@/components/system/BackupSystemInitializer";
import { TooltipProvider } from "@/components/ui/tooltip";

// Initialize connection manager early
import { connectionManager } from "@/utils/connectionManager";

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
import Backup from "./pages/Backup";
import Receipts from "./pages/Receipts"; // New receipts page

// Configuração do cliente QueryClient com melhor suporte a offline
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutos
      gcTime: 1000 * 60 * 30, // 30 minutos (anteriormente cacheTime)
      retry: (failureCount, error: any) => {
        // Don't retry if user is offline
        if (!navigator.onLine) return false;
        
        // Don't retry if error is 401/403 (auth errors)
        if (error?.status === 401 || error?.status === 403) return false;
        
        // Otherwise retry up to 3 times
        return failureCount < 3;
      },
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
  },
});

// Verify connection to Supabase on app start
connectionManager.forceCheck().then(isOnline => {
  if (isOnline) {
    console.log("Initial connection check successful");
  } else {
    console.warn("Initial connection check failed - app may be offline");
  }
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <DataProvider>
        <PrintProvider>
          <TooltipProvider>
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
                <Route path="/backup" element={<Backup />} />
                <Route path="/recibos" element={<Receipts />} /> {/* New route for receipts */}
                
                {/* Página 404 */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Router>
            
            {/* Initialize backup system on app startup */}
            <BackupSystemInitializer />
            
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
