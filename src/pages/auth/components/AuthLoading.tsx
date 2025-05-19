
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const AuthLoading = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <Card className="w-[400px]">
        <CardHeader>
          <CardTitle className="text-2xl text-center">BENEVIS</CardTitle>
        </CardHeader>
        <CardContent className="text-center py-6">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Verificando autenticação...</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default AuthLoading;
