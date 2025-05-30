
import { toast } from "sonner";

export const showSellerValidationToast = (isNativeApp: boolean, description?: string) => {
  const title = isNativeApp 
    ? "Selecione um vendedor pelo app" 
    : "Selecione um vendedor";
    
  const defaultDescription = isNativeApp
    ? "É necessário selecionar um vendedor através do aplicativo"
    : "É necessário selecionar um vendedor para continuar";

  toast.error(title, {
    description: description || defaultDescription
  });
};
