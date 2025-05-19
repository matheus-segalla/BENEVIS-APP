
import React from 'react';

const BestPractices: React.FC = () => {
  return (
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
  );
};

export default BestPractices;
