
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Clock, User } from 'lucide-react';

interface BackupTypeDisplayProps {
  type: 'auto' | 'manual' | string;
}

const BackupTypeDisplay: React.FC<BackupTypeDisplayProps> = ({ type }) => {
  // Normalize type to ensure it's one of our expected values
  const normalizedType = type === 'auto' ? 'auto' : 'manual';
  
  if (normalizedType === 'auto') {
    return (
      <Badge variant="outline" className="bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200 flex items-center gap-1 px-2">
        <Clock className="h-3 w-3" />
        <span>Automático</span>
      </Badge>
    );
  }
  
  return (
    <Badge variant="outline" className="bg-green-50 text-green-700 hover:bg-green-100 border-green-200 flex items-center gap-1 px-2">
      <User className="h-3 w-3" />
      <span>Manual</span>
    </Badge>
  );
};

export default BackupTypeDisplay;
