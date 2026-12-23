import { Suspense, lazy, useEffect } from "react";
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
import { ErrorBoundary } from "@/components/system/ErrorBoundary";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

// Initialize connection manager early
import { connectionManager } from "@/utils/connectionManager";

// Páginas carregadas sob demanda (Code Splitting por rota)
const Index = lazy(() => import("./pages/Index"));
const Products = lazy(() => import("./pages/Products"));
const Customers = lazy(() => import("./pages/Customers"));
const Orders = lazy(() => import("./pages/Orders"));
const Orcamentos = lazy(() => import("./pages/Orcamentos"));
const Accounts = lazy(() => import("./pages/Accounts"));
const Auth = lazy(() => import("./pages/Auth"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Sales = lazy(() => import("./pages/Sales"));
const Receipts = lazy(() => import("./pages/Receipts"));
const Home = lazy(() => import("./pages/Home"));

const PageFallback = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <LoadingSpinner size={36} />
  </div>
);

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

function App() {
  useEffect(() => {
    connectionManager.forceCheck(false).catch(() => {
      // handled internally by connectionManager
    });
  }, []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <Router>
          <AuthProvider>
            <DataProvider>
              <PrintProvider>
                <TooltipProvider>
                  {/* Add OfflineBanner outside of Router so it's visible on all pages */}
                  <OfflineBanner />
                  <Suspense fallback={<PageFallback />}>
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
                  </Suspense>
                  
                  {/* Toasts posicionados no centro superior com offset seguro no iOS */}
                  <Toaster
                    position="top-center"
                    richColors
                    closeButton
                    offset="calc(env(safe-area-inset-top, 0px) + 12px)"
                  />
                </TooltipProvider>
              </PrintProvider>
            </DataProvider>
          </AuthProvider>
        </Router>
        
        {/* DevTools apenas no ambiente de desenvolvimento */}
        {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
