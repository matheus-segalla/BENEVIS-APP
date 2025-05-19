
import { useAuth } from "@/hooks/useAuth";

const AuthFooter = () => {
  const { isTemporarilyLocked } = useAuth();
  
  return (
    <p className="text-xs text-gray-500">
      {isTemporarilyLocked ? (
        "Conta temporariamente bloqueada por excesso de tentativas. Tente novamente mais tarde."
      ) : (
        "Sistema de autenticação protegido. Use o email autorizado."
      )}
    </p>
  );
};

export default AuthFooter;
