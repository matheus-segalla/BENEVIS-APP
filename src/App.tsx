import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { DataProvider } from "@/context/DataProvider";
import { PrintProvider } from "@/context/PrintContext";
import { TooltipProvider } from "@/components/ui/tooltip";
import { OfflineBanner } from "@/components/OfflineBanner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { AuthProvider } from "@/hooks/useAuth";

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
import Receipts from "./pages/Receipts";
import Home from "./pages/Home";

// Configuração do cliente QueryClient com melhor suporte a offline
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutos
      gcTime: 1000 * 60 * 30, // 30 minutos (anteriormente cacheTime)
      retry: (failureCount, error: unknown) => {
        // Don't retry if user is offline
        if (!navigator.onLine) return false;

        // Don't retry if error is 401/403 (auth errors)
        const status =
          typeof error === "object" && error !== null && "status" in error
            ? (error as { status?: number }).status
            : undefined;
        if (status === 401 || status === 403) return false;

        // Otherwise retry up to 3 times
        return failureCount < 3;
      },
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
  },
});

// Verify connection to Supabase on app start - but don't show toast on initial load
connectionManager.forceCheck(false).then(isOnline => {
  if (isOnline) {
    console.log("Initial connection check successful");
  } else {
    console.warn("Initial connection check failed - app may be offline");
  }
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <DataProvider>
            <PrintProvider>
              <TooltipProvider>
                {/* Add OfflineBanner outside of Router so it's visible on all pages */}
                <OfflineBanner />
                <Routes>
                  {/* Rotas públicas */}
                  <Route path="/auth" element={<Auth />} />
                  
                  {/* Rotas protegidas com AuthGuard */}
                  <Route path="/" element={<AuthGuard><Index /></AuthGuard>} />
                  <Route path="/home" element={<AuthGuard><Home /></AuthGuard>} />
                  <Route path="/produtos" element={<AuthGuard><Products /></AuthGuard>} />
                  <Route path="/clientes" element={<AuthGuard><Customers /></AuthGuard>} />
                  <Route path="/pedidos" element={<AuthGuard><Orders /></AuthGuard>} />
                  <Route path="/orcamentos" element={<AuthGuard><Orcamentos /></AuthGuard>} />
                  <Route path="/contas" element={<AuthGuard><Accounts /></AuthGuard>} />
                  <Route path="/contas/:id" element={<AuthGuard><Accounts /></AuthGuard>} />
                  <Route path="/vendas" element={<AuthGuard><Sales /></AuthGuard>} />
                  <Route path="/recibos" element={<AuthGuard><Receipts /></AuthGuard>} />
                  
                  {/* Página 404 */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
                
                {/* Toasts de notificações - agora posicionados no lado esquerdo */}
                <Toaster position="top-left" richColors closeButton />
              </TooltipProvider>
            </PrintProvider>
          </DataProvider>
        </AuthProvider>
      </Router>
      
      {/* DevTools apenas no ambiente de desenvolvimento */}
      {process.env.NODE_ENV === "development" && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}

export default App;
