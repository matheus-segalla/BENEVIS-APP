
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ShieldAlert } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

type SecurityAlertProps = {
  show?: boolean;
};

const SecurityAlert = ({ show = false }: SecurityAlertProps) => {
  const isMobile = useIsMobile();
  
  if (!show) return null;
  
  return (
    <Alert className="mb-4 bg-yellow-50 text-yellow-700 border-yellow-200">
      <ShieldAlert className="h-4 w-4 mr-2" />
      <AlertDescription className={isMobile ? "text-sm" : ""}>
        Recomendamos ativar a autenticação de dois fatores para maior segurança.
      </AlertDescription>
    </Alert>
  );
};

export default SecurityAlert;
