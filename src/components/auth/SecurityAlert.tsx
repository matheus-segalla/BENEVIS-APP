
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

type SecurityAlertProps = {
  show?: boolean;
};

const SecurityAlert = ({ show = false }: SecurityAlertProps) => {
  const { user, setupMFA } = useAuth();
  const isMobile = useIsMobile();
  
  if (!show) return null;
  
  // Check if user has factors set up
  const hasMFA = user?.factors && Object.keys(user.factors).length > 0;
  
  const handleSetupMFA = () => {
    setupMFA();
  };
  
  return (
    <Alert className={`mb-4 ${hasMFA ? 'bg-green-50 text-green-700 border-green-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'}`}>
      {hasMFA ? (
        <>
          <ShieldCheck className="h-4 w-4 mr-2" />
          <AlertTitle>Autenticação de dois fatores ativada</AlertTitle>
          <AlertDescription className={isMobile ? "text-sm" : ""}>
            Sua conta está protegida com autenticação de dois fatores.
          </AlertDescription>
        </>
      ) : (
        <>
          <ShieldAlert className="h-4 w-4 mr-2" />
          <AlertTitle>Proteção adicional recomendada</AlertTitle>
          <AlertDescription className={isMobile ? "text-sm" : ""}>
            Recomendamos ativar a autenticação de dois fatores para maior segurança.
            <div className="mt-2">
              <Button 
                size="sm" 
                variant="outline" 
                className="bg-yellow-100 hover:bg-yellow-200 border-yellow-300"
                onClick={handleSetupMFA}
              >
                Configurar 2FA agora
              </Button>
            </div>
          </AlertDescription>
        </>
      )}
    </Alert>
  );
};

export default SecurityAlert;
