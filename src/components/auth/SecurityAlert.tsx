
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ShieldAlert } from "lucide-react";

const SecurityAlert = () => {
  return (
    <Alert className="mb-4 bg-yellow-50 text-yellow-700 border-yellow-200">
      <ShieldAlert className="h-4 w-4 mr-2" />
      <AlertDescription>
        Recomendamos ativar a autenticação de dois fatores para maior segurança.
      </AlertDescription>
    </Alert>
  );
};

export default SecurityAlert;
