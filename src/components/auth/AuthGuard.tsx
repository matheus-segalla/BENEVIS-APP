
import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { connectionManager } from "@/utils/connectionManager";
import { toast } from "sonner";

type AuthGuardProps = {
  children: React.ReactNode;
};

export const AuthGuard = ({ children }: AuthGuardProps) => {
  const { user, loading, verifySession } = useAuth();
  const [isVerifying, setIsVerifying] = useState(false);
  const location = useLocation();
  
  // Verify connection and session integrity when component mounts
  useEffect(() => {
    const verifyAuthentication = async () => {
      if (!user && !loading) {
        return; // Already not authenticated, no need to verify
      }

      setIsVerifying(true);
      try {
        // Check connection first (but don't show toast)
        const isOnline = await connectionManager.forceCheck(false);
        
        if (isOnline) {
          // Verify session integrity
          const isSessionValid = await verifySession();
          if (!isSessionValid && user) {
            // Session is invalid but we have a user in state
            toast.error("Sua sessão expirou. Por favor, faça login novamente.");
          }
        }
      } catch (error) {
        console.error("Error verifying authentication:", error);
      } finally {
        setIsVerifying(false);
      }
    };

    verifyAuthentication();
  }, [user, loading, verifySession]);

  // Show loading state while auth is being checked
  if (loading || isVerifying) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <LoadingSpinner size={48} className="mb-4" />
          <p className="text-lg font-medium text-gray-700">Verificando autenticação...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // User is authenticated, render the protected content
  return <>{children}</>;
};
