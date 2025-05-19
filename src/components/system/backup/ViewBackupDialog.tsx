
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Backup } from "@/utils/backup/types";
import { getBackupStats } from "@/utils/backup/importExport";
import { formatBytes } from "@/utils/backup/utils";
import { format } from "date-fns";

interface ViewBackupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  backup: Backup | null;
  onRestoreSelected: (entities: string[]) => Promise<void>;
}

const ViewBackupDialog: React.FC<ViewBackupDialogProps> = ({
  open,
  onOpenChange,
  backup,
  onRestoreSelected
}) => {
  const [selectedEntities, setSelectedEntities] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("summary");

  // Early return if no backup data
  if (!backup) {
    return null;
  }

  const stats = getBackupStats(backup);
  const entities = Object.keys(backup.data || {});
  
  // Format metadata
  const createdAt = new Date(backup.metadata.createdAt);
  const formattedCreatedAt = format(createdAt, "dd/MM/yyyy HH:mm:ss");
  
  // Handle entity selection
  const toggleEntity = (entity: string) => {
    if (selectedEntities.includes(entity)) {
      setSelectedEntities(entities => entities.filter(e => e !== entity));
    } else {
      setSelectedEntities(entities => [...entities, entity]);
    }
  };
  
  // Helper to get sample items from an entity
  const getSampleItems = (entity: string, max: number = 3) => {
    const items = backup.data[entity];
    if (!Array.isArray(items) || items.length === 0) {
      return [];
    }
    
    return items.slice(0, max);
  };
  
  // Get entity display name
  const getEntityDisplayName = (entity: string) => {
    const displayNames: Record<string, string> = {
      'orders': 'Pedidos',
      'customers': 'Clientes',
      'products': 'Produtos',
      'accounts': 'Contas',
      'syncQueue': 'Fila de Sincronização'
    };
    
    return displayNames[entity] || entity;
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Visualizar Backup</DialogTitle>
          <DialogDescription>
            Visualize os dados contidos neste backup sem restaurá-los
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-2">
          <Card className="mb-4">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium">Informações</h3>
                  <div className="text-sm text-muted-foreground mt-1">
                    <div className="flex justify-between py-1 border-b">
                      <span>Nome:</span>
                      <span className="font-medium text-foreground">{backup.metadata.name}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span>Data de criação:</span>
                      <span className="font-medium text-foreground">{formattedCreatedAt}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span>Tipo:</span>
                      <span className="font-medium text-foreground">
                        {backup.metadata.type === 'auto' ? 'Automático' : 'Manual'}
                      </span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span>Tamanho:</span>
                      <span className="font-medium text-foreground">
                        {formatBytes(JSON.stringify(backup).length)}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-medium">Contagem de Dados</h3>
                  <div className="grid grid-cols-1 gap-2 mt-1">
                    {Object.entries(stats).map(([entity, count]) => (
                      <div key={entity} className="flex justify-between items-center">
                        <span className="text-sm">{getEntityDisplayName(entity)}:</span>
                        <Badge variant="secondary">{count} itens</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid grid-cols-2 mb-4">
              <TabsTrigger value="summary">Resumo</TabsTrigger>
              <TabsTrigger value="selective">Restauração Seletiva</TabsTrigger>
            </TabsList>
            
            <TabsContent value="summary" className="space-y-4">
              {entities.map(entity => (
                <Card key={entity}>
                  <CardContent className="pt-6">
                    <h3 className="font-medium mb-2">{getEntityDisplayName(entity)} ({stats[entity] || 0})</h3>
                    <div className="text-sm">
                      {stats[entity] > 0 ? (
                        <div className="overflow-x-auto">
                          <pre className="bg-slate-50 p-3 rounded text-xs leading-relaxed border max-h-40 overflow-y-auto">
                            {JSON.stringify(getSampleItems(entity), null, 2)}
                            {stats[entity] > 3 && (
                              <div className="text-muted-foreground mt-2 font-normal">
                                ... e mais {stats[entity] - 3} itens não exibidos
                              </div>
                            )}
                          </pre>
                        </div>
                      ) : (
                        <div className="text-muted-foreground">Sem dados</div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
            
            <TabsContent value="selective">
              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-medium mb-3">Selecione os dados para restaurar</h3>
                  <div className="grid gap-3">
                    {entities.map(entity => (
                      <div key={entity} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={`entity-${entity}`}
                          checked={selectedEntities.includes(entity)}
                          onChange={() => toggleEntity(entity)}
                          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <label htmlFor={`entity-${entity}`} className="text-sm font-medium">
                          {getEntityDisplayName(entity)} ({stats[entity] || 0} itens)
                        </label>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
        
        <DialogFooter>
          <div className="flex justify-between w-full">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Fechar
            </Button>
            
            {activeTab === "selective" && (
              <Button 
                onClick={() => onRestoreSelected(selectedEntities)}
                disabled={selectedEntities.length === 0}
              >
                Restaurar Selecionados
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ViewBackupDialog;
