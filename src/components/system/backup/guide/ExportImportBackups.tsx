
import React from 'react';
import { Download, AlertTriangle } from 'lucide-react';

const ExportImportBackups: React.FC = () => {
  return (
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
  );
};

export default ExportImportBackups;
