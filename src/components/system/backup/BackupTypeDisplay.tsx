
import React from 'react';
import { Badge } from "@/components/ui/badge";

interface BackupTypeDisplayProps {
  type: 'auto' | 'manual';
}

const BackupTypeDisplay: React.FC<BackupTypeDisplayProps> = ({ type }) => {
  if (type === 'auto') {
    return <Badge variant="secondary" className="bg-blue-100 text-blue-800">Automático</Badge>;
  } else {
    return <Badge variant="outline" className="bg-green-100 text-green-800">Manual</Badge>;
  }
};

export default BackupTypeDisplay;
