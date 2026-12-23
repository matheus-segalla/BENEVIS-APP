
import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { connectionManager } from "@/utils/connectionManager";
import { toast } from "sonner";
import { useAuthVerification } from "@/hooks/useAuthVerification";
import { authCache } from "@/utils/authCache";

type AuthGuardProps = {
  children: React.ReactNode;
};

export const AuthGuard = ({ children }: AuthGuardProps) => {
  const { user, loading, verifySession } = useAuth();
  const [initialCheckComplete, setInitialCheckComplete] = useState(false);
  const location = useLocation();
  const { isVerifying, verifyWithCache } = useAuthVerification();
  
  // Verificação otimizada com cache
  useEffect(() => {
    const performOptimizedVerification = async () => {
      // Se não há usuário ou ainda está carregando, não fazer nada
      if (!user || loading) {
        setInitialCheckComplete(true);
        return;
      }

      try {
        // Verifica com cache inteligente
        const isSessionValid = await verifyWithCache(user.id, async () => {
          // Verifica conexão primeiro (sem toast)
          const isOnline = await connectionManager.forceCheck(false);
          
          if (!isOnline) {
            console.log('=== AUTH GUARD - OFFLINE, ASSUMINDO SESSÃO VÁLIDA ===');
            return true; // Assume válido quando offline
          }

          // Verifica sessão apenas se online
          return await verifySession();
        });

        if (!isSessionValid && user) {
          console.log('=== AUTH GUARD - SESSÃO INVÁLIDA, INVALIDANDO CACHE ===');
          authCache.invalidateCache();
          toast.error("Sua sessão expirou. Por favor, faça login novamente.");
        }
      } catch (error) {
        console.error("Erro na verificação otimizada:", error);
        authCache.invalidateCache();
      } finally {
        setInitialCheckComplete(true);
      }
    };

    performOptimizedVerification();
  }, [user?.id, loading, verifySession, verifyWithCache]);

  // Inicia verificação periódica em background quando usuário está logado
  useEffect(() => {
    if (user) {
      authCache.startBackgroundVerification(async () => {
        console.log('=== AUTH GUARD - VERIFICAÇÃO EM BACKGROUND ===');
        const isOnline = await connectionManager.forceCheck(false);
        if (isOnline) {
          const isValid = await verifySession();
          if (isValid) {
            authCache.setVerificationValid(user.id);
          } else {
            authCache.invalidateCache();
          }
        }
      });
    } else {
      authCache.stopBackgroundVerification();
      authCache.invalidateCache();
    }

    return () => {
      authCache.stopBackgroundVerification();
    };
  }, [user, verifySession]);

  // Loading state otimizado
  const shouldShowLoading = loading || (!initialCheckComplete && (isVerifying || !user));

  if (shouldShowLoading) {
    return (
      <div className="flex items-center justify-center min-h-[100dvh] bg-gray-50 px-4">
        <div className="text-center">
          <LoadingSpinner size={48} className="mb-4" />
          <p className="text-base font-medium text-gray-700">
            {loading ? "Verificando autenticação..." : "Validando sessão..."}
          </p>
        </div>
      </div>
    );
  }

  // Redirect para login se não autenticado
  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // Usuário autenticado, renderizar conteúdo protegido
  return <>{children}</>;
};
