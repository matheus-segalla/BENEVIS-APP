
import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { CloudOff } from 'lucide-react';

const OfflineNotice: React.FC = () => {
  return (
    <Card className="bg-yellow-50 border-yellow-200">
      <CardHeader className="pb-2">
        <CardTitle className="text-yellow-800 flex items-center">
          <CloudOff className="mr-2 h-5 w-5" />
          Modo Offline
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-yellow-700">
          Você está no modo offline. As operações de backup permanecem disponíveis localmente, 
          mas o envio para a nuvem não estará disponível até que você se reconecte.
        </p>
      </CardContent>
    </Card>
  );
};

export default OfflineNotice;
