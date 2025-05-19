
import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

const RestorationProcedures: React.FC = () => {
  return (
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
  );
};

export default RestorationProcedures;
