
import { useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Loader2, ShieldAlert } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Auth = () => {
  const { user, signIn, signUp, resendVerificationEmail, loading: authLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("login");
  const [verificationEmailSent, setVerificationEmailSent] = useState(false);
  const [lastEmailUsed, setLastEmailUsed] = useState("");

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    setLastEmailUsed(email);
    
    try {
      await signIn(email, password);
    } catch (error: any) {
      setError(error.message || "Erro ao fazer login");
      
      if (error.message.includes("Email não confirmado")) {
        setVerificationEmailSent(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsLoading(true);
    setLastEmailUsed(email);
    
    // Validate password strength
    if (password.length < 8) {
      setError("A senha deve ter pelo menos 8 caracteres");
      setIsLoading(false);
      return;
    }

    // Check for common security patterns
    if (!/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[a-z]/.test(password)) {
      setError("A senha deve conter letras maiúsculas, minúsculas e números");
      setIsLoading(false);
      return;
    }
    
    try {
      const response = await signUp(email, password);
      
      if (response?.user?.identities?.length === 0) {
        setError("Este email já está cadastrado");
      } else {
        setSuccess("Cadastro iniciado! Verifique seu email para confirmar sua conta.");
        setVerificationEmailSent(true);
      }
    } catch (error: any) {
      console.error("Signup error:", error);
      setError(error.message || "Erro ao criar conta");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setIsLoading(true);
    try {
      await resendVerificationEmail(lastEmailUsed);
      setSuccess("Email de verificação reenviado com sucesso!");
    } catch (error: any) {
      setError("Erro ao reenviar email de verificação: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-[400px]">
        <CardHeader>
          <CardTitle className="text-2xl text-center">BENEVIS</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup">Cadastro</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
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
              
              <Alert className="mb-4 bg-yellow-50 text-yellow-700 border-yellow-200">
                <ShieldAlert className="h-4 w-4 mr-2" />
                <AlertDescription>
                  Recomendamos ativar a autenticação de dois fatores para maior segurança.
                </AlertDescription>
              </Alert>
              
              {verificationEmailSent && (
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
              )}
              
              <form onSubmit={handleLogin} className="space-y-4">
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
                    disabled={isLoading}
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
                    disabled={isLoading}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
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
            </TabsContent>
            
            <TabsContent value="signup">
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
                <form onSubmit={handleSignUp} className="space-y-4">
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
            </TabsContent>
          </Tabs>
        </CardContent>
        <CardFooter className="flex justify-center">
          <p className="text-xs text-gray-500">
            Somente emails autorizados podem acessar o sistema.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default Auth;
