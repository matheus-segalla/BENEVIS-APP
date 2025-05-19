
import React from 'react';
import { Info } from 'lucide-react';

const HowToCreateBackups: React.FC = () => {
  return (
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
  );
};

export default HowToCreateBackups;
