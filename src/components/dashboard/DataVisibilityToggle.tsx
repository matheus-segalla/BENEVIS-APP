
import React from 'react';
import { Switch } from "@/components/ui/switch";
import { Eye, EyeOff } from "lucide-react";
import { Label } from "@/components/ui/label";

type DataVisibilityToggleProps = {
  isVisible: boolean;
  onToggleVisibility: () => void;
};

const DataVisibilityToggle: React.FC<DataVisibilityToggleProps> = ({ isVisible, onToggleVisibility }) => {
  return (
    <div className="flex items-center gap-3 bg-muted/80 border rounded-full px-4 py-2 shadow-sm">
      <Switch 
        id="data-visibility" 
        checked={isVisible} 
        onCheckedChange={onToggleVisibility}
        className="data-[state=checked]:bg-accent"
      />
      <Label htmlFor="data-visibility" className="flex items-center cursor-pointer gap-1.5 text-sm">
        {isVisible ? (
          <>
            <Eye className="h-4 w-4 text-accent" />
            <span>Ocultar valores</span>
          </>
        ) : (
          <>
            <EyeOff className="h-4 w-4" />
            <span>Mostrar valores</span>
          </>
        )}
      </Label>
    </div>
  );
};

export default DataVisibilityToggle;
