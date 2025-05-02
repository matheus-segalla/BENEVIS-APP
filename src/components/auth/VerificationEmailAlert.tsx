
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

type VerificationEmailAlertProps = {
  isLoading: boolean;
  handleResendVerification: () => Promise<void>;
};

const VerificationEmailAlert = ({ 
  isLoading, 
  handleResendVerification 
}: VerificationEmailAlertProps) => {
  return (
    <Alert className="mb-4 bg-yellow-50 text-yellow-700 border-yellow-200">
      <AlertTitle>Verificação de Email Necessária</AlertTitle>
      <AlertDescription className="mt-2">
        <p>Verifique sua caixa de entrada e confirme seu email antes de fazer login.</p>
        <Button 
          variant="outline" 
          size="sm" 
          className="mt-2 bg-yellow-100 border-yellow-300"
          onClick={handleResendVerification}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-3 w-3 animate-spin" />
              Enviando...
            </>
          ) : (
            "Reenviar Email de Verificação"
          )}
        </Button>
      </AlertDescription>
    </Alert>
  );
};

export default VerificationEmailAlert;
