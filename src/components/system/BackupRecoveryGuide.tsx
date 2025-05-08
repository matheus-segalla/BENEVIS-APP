
import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Download, Upload, RefreshCw, AlertTriangle, Info } from 'lucide-react';

const BackupRecoveryGuide = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Info className="h-5 w-5 text-blue-600" />
          Guia de Backup e Recuperação
        </CardTitle>
        <CardDescription>
          Procedimentos e melhores práticas para gerenciamento de backup e restauração de dados
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="item-1">
            <AccordionTrigger>Como criar backups</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                <p>
                  O sistema cria backups automáticos diários, mas você também pode criar backups manuais a qualquer momento.
                </p>
                
                <h4 className="font-medium">Para criar um backup manual:</h4>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>Clique no botão "Criar Backup" no topo da página</li>
                  <li>Informe um nome descritivo para identificar seu backup</li>
                  <li>Selecione quais tipos de dados você deseja incluir no backup</li>
                  <li>Confirme a criação do backup</li>
                </ol>
                
                <div className="bg-blue-50 p-3 rounded-md border border-blue-100">
                  <h4 className="font-semibold text-blue-800 flex items-center gap-1">
                    <Info className="h-4 w-4" />
                    Recomendação
                  </h4>
                  <p className="text-blue-700 text-sm">
                    Crie backups manuais antes de realizar operações importantes como importação em lote de dados ou alterações massivas no sistema.
                  </p>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
          
          <AccordionItem value="item-2">
            <AccordionTrigger>Como exportar e importar backups</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                <h4 className="font-medium">Exportar backups:</h4>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>Localize o backup que deseja exportar na lista</li>
                  <li>Clique no botão <Download className="inline h-4 w-4" /> para baixar o arquivo</li>
                  <li>O backup será salvo como um arquivo JSON no seu dispositivo</li>
                  <li>Guarde esse arquivo em local seguro para uso futuro ou transferência</li>
                </ol>
                
                <h4 className="font-medium">Importar backups:</h4>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>Clique no botão "Importar" no topo da página</li>
                  <li>Selecione o arquivo JSON de backup previamente exportado</li>
                  <li>O sistema validará o arquivo e importará os dados</li>
                  <li>O backup importado aparecerá na lista com um marcador "Importado"</li>
                </ol>
                
                <div className="bg-yellow-50 p-3 rounded-md border border-yellow-100">
                  <h4 className="font-semibold text-yellow-800 flex items-center gap-1">
                    <AlertTriangle className="h-4 w-4" />
                    Atenção
                  </h4>
                  <p className="text-yellow-700 text-sm">
                    Os arquivos de backup contêm dados confidenciais. Certifique-se de armazená-los com segurança e transferi-los por meios seguros.
                  </p>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
          
          <AccordionItem value="item-3">
            <AccordionTrigger>Procedimentos de restauração</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                <div className="bg-red-50 p-3 rounded-md border border-red-100 mb-4">
                  <h4 className="font-semibold text-red-800 flex items-center gap-1">
                    <AlertTriangle className="h-4 w-4" />
                    Aviso importante
                  </h4>
                  <p className="text-red-700 text-sm">
                    A restauração de um backup substituirá todos os dados atuais pelos dados do backup selecionado. 
                    Esta operação não pode ser desfeita.
                  </p>
                </div>
                
                <h4 className="font-medium">Passos para restauração segura:</h4>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>Crie um backup dos dados atuais antes de realizar uma restauração</li>
                  <li>Verifique se o backup que deseja restaurar está íntegro e válido</li>
                  <li>Clique no botão <RefreshCw className="inline h-4 w-4" /> do backup que deseja restaurar</li>
                  <li>Confirme a operação quando solicitado</li>
                  <li>Aguarde a conclusão da restauração</li>
                  <li>Recarregue a aplicação quando solicitado para ver os dados restaurados</li>
                </ol>
                
                <h4 className="font-medium">Em caso de falha na restauração:</h4>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>Verifique os logs do console para identificar erros específicos</li>
                  <li>Tente importar um backup mais recente</li>
                  <li>Se o problema persistir, entre em contato com o suporte</li>
                </ol>
              </div>
            </AccordionContent>
          </AccordionItem>
          
          <AccordionItem value="item-4">
            <AccordionTrigger>Melhores práticas</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-3">
                <h4 className="font-medium">Rotina de backup recomendada:</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Mantenha os backups automáticos diários ativados</li>
                  <li>Crie backups manuais adicionais antes de operações importantes</li>
                  <li>Exporte backups importantes para armazenamento externo mensalmente</li>
                  <li>Verifique periodicamente a integridade dos backups mais antigos</li>
                </ul>
                
                <h4 className="font-medium">Segurança de dados:</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Armazene cópias exportadas em pelo menos dois locais distintos</li>
                  <li>Proteja os arquivos de backup com senhas ou criptografia</li>
                  <li>Mantenha um registro de quais dados estão em cada backup</li>
                  <li>Teste o processo de restauração periodicamente com backups de teste</li>
                </ul>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
};

export default BackupRecoveryGuide;
