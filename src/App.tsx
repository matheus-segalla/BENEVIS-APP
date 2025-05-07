
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { DataProvider } from "@/context/DataContext";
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
import { LoadingSpinner } from "./components/ui/LoadingSpinner";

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

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <DataProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/auth/mfa" element={<ProtectedRoute><AuthMFA /></ProtectedRoute>} />
            <Route path="/" element={<ProtectedRoute><Index /></ProtectedRoute>} />
            <Route path="/produtos" element={<ProtectedRoute><Products /></ProtectedRoute>} />
            <Route path="/clientes" element={<ProtectedRoute><Customers /></ProtectedRoute>} />
            <Route path="/pedidos" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
            {/* Adicionando redirecionamento da rota /orders para /pedidos */}
            <Route path="/orders" element={<Navigate to="/pedidos" replace />} />
            <Route path="/contas" element={<ProtectedRoute><Accounts /></ProtectedRoute>} />
            <Route path="/vendas" element={<ProtectedRoute><Sales /></ProtectedRoute>} />
            <Route path="/orcamentos" element={<ProtectedRoute><Orcamentos /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </TooltipProvider>
      </DataProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
