
import { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";

type LoginFormProps = {
  email: string;
  setEmail: (email: string) => void;
  password: string;
  setPassword: (password: string) => void;
  isLoading: boolean;
  isDisabled?: boolean;
  error: string | null;
  success: string | null;
  showMfaAlert?: boolean;
  onSubmit?: (e: FormEvent) => void;
};

const LoginForm = ({
  email,
  setEmail,
  password,
  setPassword,
  isLoading,
  isDisabled = false,
  error,
  success,
  showMfaAlert = false,
  onSubmit,
}: LoginFormProps) => {
  const inputsDisabled = isLoading || isDisabled;

  return (
    <>
      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert className="mb-4 bg-green-50 text-green-700 border-green-200">
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}
      
      <form className="space-y-4" onSubmit={onSubmit}>
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Seu email"
            required
            disabled={inputsDisabled}
            className="text-base sm:text-sm"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium">
            Senha
          </label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Sua senha"
            required
            disabled={inputsDisabled}
            className="text-base sm:text-sm"
          />
        </div>
        <Button type="submit" className="w-full" disabled={inputsDisabled}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Carregando
            </>
          ) : (
            "Entrar"
          )}
        </Button>
      </form>
    </>
  );
};

export default LoginForm;
