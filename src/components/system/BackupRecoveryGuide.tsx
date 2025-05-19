
import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion
} from "@/components/ui/accordion";
import { Info } from 'lucide-react';

import GuideAccordionItem from './backup/guide/GuideAccordionItem';
import HowToCreateBackups from './backup/guide/HowToCreateBackups';
import ExportImportBackups from './backup/guide/ExportImportBackups';
import RestorationProcedures from './backup/guide/RestorationProcedures';
import BestPractices from './backup/guide/BestPractices';

const BackupRecoveryGuide: React.FC = () => {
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
          <GuideAccordionItem value="item-1" title="Como criar backups">
            <HowToCreateBackups />
          </GuideAccordionItem>
          
          <GuideAccordionItem value="item-2" title="Como exportar e importar backups">
            <ExportImportBackups />
          </GuideAccordionItem>
          
          <GuideAccordionItem value="item-3" title="Procedimentos de restauração">
            <RestorationProcedures />
          </GuideAccordionItem>
          
          <GuideAccordionItem value="item-4" title="Melhores práticas">
            <BestPractices />
          </GuideAccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
};

export default BackupRecoveryGuide;
