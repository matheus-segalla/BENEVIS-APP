
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { DataProvider } from "@/context/DataContext";
import { PrintProvider } from "@/context/PrintContext";

// Páginas
import Index from "./pages/Index";
import Products from "./pages/Products";
import Customers from "./pages/Customers";
import Orders from "./pages/Orders";
import Orcamentos from "./pages/Orcamentos";
import Accounts from "./pages/Accounts";
import AccountDetail from "./pages/AccountDetail";
import NotFound from "./pages/NotFound";
import LoginPage from "./pages/Login";
import SignUpPage from "./pages/SignUp";
import ResetPassword from "./pages/ResetPassword";

// Verificação de autenticação
import AuthCheck from "./components/auth/AuthCheck";

// Inicializar cliente de consulta com configurações de cache
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutos
      cacheTime: 1000 * 60 * 30, // 30 minutos
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <PrintProvider>
        <DataProvider>
          <Router>
            <Routes>
              {/* Rotas públicas */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignUpPage />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              
              {/* Rotas protegidas */}
              <Route
                path="/"
                element={
                  <AuthCheck>
                    <Index />
                  </AuthCheck>
                }
              />
              <Route
                path="/produtos"
                element={
                  <AuthCheck>
                    <Products />
                  </AuthCheck>
                }
              />
              <Route
                path="/clientes"
                element={
                  <AuthCheck>
                    <Customers />
                  </AuthCheck>
                }
              />
              <Route
                path="/pedidos"
                element={
                  <AuthCheck>
                    <Orders />
                  </AuthCheck>
                }
              />
              <Route
                path="/orcamentos"
                element={
                  <AuthCheck>
                    <Orcamentos />
                  </AuthCheck>
                }
              />
              <Route
                path="/contas"
                element={
                  <AuthCheck>
                    <Accounts />
                  </AuthCheck>
                }
              />
              <Route
                path="/contas/:id"
                element={
                  <AuthCheck>
                    <AccountDetail />
                  </AuthCheck>
                }
              />
              {/* Página 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Router>
          
          {/* Toasts de notificações */}
          <Toaster position="top-right" richColors closeButton />
        </DataProvider>
      </PrintProvider>
      
      {/* DevTools apenas no ambiente de desenvolvimento */}
      {process.env.NODE_ENV === "development" && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}

export default App;
