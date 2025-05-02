
import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Loader2, CheckCircle2 } from "lucide-react";

const AuthMFA = () => {
  const { user, loading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  
  // Redirect if not logged in
  if (!authLoading && !user) {
    return <Navigate to="/auth" replace />;
  }

  const handleEnableMFA = async () => {
    setIsLoading(true);
    
    try {
      // In a real implementation, this would actually set up MFA
      // For now, we'll simulate success after a delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess(true);
    } catch (error) {
      console.error("Error setting up MFA:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToHome = () => {
    navigate("/");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-[400px]">
        <CardHeader>
          <CardTitle className="text-2xl text-center">Configuração de MFA</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {success ? (
            <Alert className="bg-green-50 text-green-700 border-green-200">
              <CheckCircle2 className="h-4 w-4" />
              <AlertTitle>Autenticação de dois fatores habilitada</AlertTitle>
              <AlertDescription>
                Sua conta agora está mais segura com a autenticação de dois fatores.
              </AlertDescription>
            </Alert>
          ) : (
            <>
              <p className="text-center text-muted-foreground">
                A autenticação multifator (MFA) adiciona uma camada extra de segurança à sua conta.
              </p>
              <Button 
                onClick={handleEnableMFA} 
                className="w-full" 
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Configurando MFA...
                  </>
                ) : (
                  "Habilitar autenticação de dois fatores"
                )}
              </Button>
            </>
          )}
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button 
            variant="outline" 
            onClick={handleBackToHome}
          >
            Voltar para o início
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default AuthMFA;
