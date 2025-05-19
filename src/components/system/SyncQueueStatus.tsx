
import React from 'react';
import { useSyncQueueStatus } from '@/utils/syncQueue';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, AlertTriangle, Check, Clock } from 'lucide-react';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { format } from 'date-fns';

const SyncQueueStatus: React.FC = () => {
  const { pending, failed, total, lastSync, processing, retry, process } = useSyncQueueStatus();
  const { isOffline } = useOfflineStatus();
  
  // If nothing in queue and online, don't show
  if (total === 0 && !isOffline) {
    return null;
  }
  
  return (
    <Card className={
      failed > 0 
        ? "border-red-200 bg-red-50" 
        : isOffline 
          ? "border-yellow-200 bg-yellow-50"
          : "border-green-200 bg-green-50"
    }>
      <CardHeader className="pb-2">
        <CardTitle className={
          failed > 0 
            ? "text-red-700" 
            : isOffline 
              ? "text-yellow-700"
              : "text-green-700"
        }>
          Status da Sincronização
        </CardTitle>
        <CardDescription>
          {isOffline 
            ? "Você está offline. As alterações serão sincronizadas quando estiver online."
            : total > 0
              ? `${pending} operações pendentes, ${failed} com falha`
              : "Todos os dados estão sincronizados"}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="pb-2">
        <div className="flex flex-col gap-2">
          {lastSync && (
            <div className="flex items-center gap-1 text-sm">
              <Clock className="h-3.5 w-3.5" />
              <span>Última sincronização: {format(new Date(lastSync), 'dd/MM/yyyy HH:mm:ss')}</span>
            </div>
          )}
          
          <div className="flex flex-wrap gap-2">
            {pending > 0 && (
              <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                {pending} pendente{pending !== 1 ? 's' : ''}
              </Badge>
            )}
            
            {failed > 0 && (
              <Badge variant="outline" className="bg-red-100 text-red-800">
                {failed} falha{failed !== 1 ? 's' : ''}
              </Badge>
            )}
            
            {total === 0 && !isOffline && (
              <Badge variant="outline" className="bg-green-100 text-green-800">
                <Check className="mr-1 h-3 w-3" />
                Sincronizado
              </Badge>
            )}
            
            {processing && (
              <Badge variant="outline" className="bg-blue-100 text-blue-800">
                <RefreshCw className="mr-1 h-3 w-3 animate-spin" />
                Sincronizando...
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
      
      <CardFooter>
        <div className="flex gap-2">
          {failed > 0 && (
            <Button 
              size="sm" 
              variant="outline"
              className="bg-red-100 hover:bg-red-200 text-red-800 border-red-300"
              onClick={retry}
              disabled={processing || isOffline}
            >
              <AlertTriangle className="mr-1 h-3.5 w-3.5" />
              Tentar novamente
            </Button>
          )}
          
          {(pending > 0 && !isOffline) && (
            <Button 
              size="sm" 
              variant="outline"
              className="bg-blue-100 hover:bg-blue-200 text-blue-800 border-blue-300"
              onClick={process}
              disabled={processing}
            >
              <RefreshCw className={`mr-1 h-3.5 w-3.5 ${processing ? 'animate-spin' : ''}`} />
              {processing ? 'Sincronizando...' : 'Sincronizar agora'}
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
};

export default SyncQueueStatus;
