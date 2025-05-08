
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { DataProvider } from "@/context/DataProvider";
import { useAuth } from "@/hooks/useAuth";
import Index from "./pages/Index";
import Products from "./pages/Products";
import Customers from "./pages/Customers";
import Accounts from "./pages/Accounts";
import Auth from "./pages/Auth";
import AuthMFA from "./pages/AuthMFA";
import NotFound from "./pages/NotFound";
import Orders from "./pages/Orders";
import Sales from "./pages/Sales";
import Orcamentos from "./pages/Orcamentos";
import Backup from "./pages/Backup";
import { LoadingSpinner } from "./components/ui/LoadingSpinner";
import OfflineBanner from "./components/OfflineBanner";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner size={36} />
      </div>
    );
  }
  
  if (!user) return <Navigate to="/auth" replace />;

  return <>{children}</>;
};

// Create a new instance of QueryClient with optimized defaults
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // Don't refetch when user focuses on window
      refetchOnReconnect: true,    // Refetch on network reconnect
      retry: 1,                    // Only retry once on failure
      staleTime: 1000 * 60 * 5,    // Data becomes stale after 5 minutes
      gcTime: 1000 * 60 * 30,      // Cache is kept for 30 minutes (replaces cacheTime)
    },
  },
});

// Import the backup initializer
import BackupSystemInitializer from './components/system/BackupSystemInitializer';

function App() {
  return (
    <>
      <BackupSystemInitializer />
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <DataProvider>
            <TooltipProvider>
              <OfflineBanner />
              <Toaster />
              <Sonner />
              <Routes>
                <Route path="/auth" element={<Auth />} />
                <Route path="/auth/mfa" element={<ProtectedRoute><AuthMFA /></ProtectedRoute>} />
                <Route path="/" element={<ProtectedRoute><Index /></ProtectedRoute>} />
                <Route path="/produtos" element={<ProtectedRoute><Products /></ProtectedRoute>} />
                <Route path="/clientes" element={<ProtectedRoute><Customers /></ProtectedRoute>} />
                <Route path="/pedidos" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
                <Route path="/orders" element={<Navigate to="/pedidos" replace />} />
                <Route path="/contas" element={<ProtectedRoute><Accounts /></ProtectedRoute>} />
                <Route path="/vendas" element={<ProtectedRoute><Sales /></ProtectedRoute>} />
                <Route path="/orcamentos" element={<ProtectedRoute><Orcamentos /></ProtectedRoute>} />
                <Route path="/backup" element={<ProtectedRoute><Backup /></ProtectedRoute>} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </TooltipProvider>
          </DataProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </>
  );
}

export default App;
