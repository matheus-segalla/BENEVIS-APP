
import { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

type SignupFormProps = {
  email: string;
  setEmail: (email: string) => void;
  password: string;
  setPassword: (password: string) => void;
  isLoading: boolean;
  error: string | null;
  success: string | null;
  setActiveTab: (tab: string) => void;
  onSubmit?: (e: FormEvent) => void;
};

const SignupForm = ({
  email,
  setEmail,
  password,
  setPassword,
  isLoading,
  error,
  success,
  setActiveTab,
  onSubmit,
}: SignupFormProps) => {
  const isMobile = useIsMobile();
  
  return (
    <>
      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      
      {success && (
        <Alert className="mb-4 bg-green-50 text-green-700 border-green-200">
          <AlertTitle>Cadastro Iniciado</AlertTitle>
          <AlertDescription className="mt-2">
            <p>{success}</p>
            <Button 
              variant="outline" 
              size="sm" 
              className="mt-2 bg-green-100 border-green-300"
              onClick={() => setActiveTab("login")}
            >
              Ir para login
            </Button>
          </AlertDescription>
        </Alert>
      )}
      
      {!success && (
        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-2">
            <label htmlFor="signup-email" className="text-sm font-medium">
              Email
            </label>
            <Input
              id="signup-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Seu email"
              required
              disabled={isLoading}
              className="text-base sm:text-sm"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="signup-password" className="text-sm font-medium">
              Senha
            </label>
            <Input
              id="signup-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Sua senha"
              required
              disabled={isLoading}
              className="text-base sm:text-sm"
            />
            <p className="text-xs text-muted-foreground">
              A senha deve ter pelo menos 8 caracteres, incluindo letras maiúsculas, minúsculas e números.
            </p>
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Carregando
              </>
            ) : (
              "Cadastrar"
            )}
          </Button>
        </form>
      )}
    </>
  );
};

export default SignupForm;
