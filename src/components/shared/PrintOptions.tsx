
import React from 'react';
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Printer, Palette } from "lucide-react";
import { usePrintSettings } from '@/context/PrintContext';
import { cn } from '@/lib/format';

interface PrintOptionsProps {
  className?: string;
}

const PrintOptions: React.FC<PrintOptionsProps> = ({ className }) => {
  const { colorMode, toggleColorMode } = usePrintSettings();
  const isColor = colorMode === 'color';

  return (
    <div className={cn("flex items-center gap-2 p-2 rounded-md bg-gray-50 border", className)}>
      <div className="flex items-center gap-1.5">
        <Printer className="h-4 w-4 text-gray-600" />
        <Label htmlFor="color-mode" className="text-sm font-medium">
          Impressão colorida
        </Label>
      </div>
      <Switch
        id="color-mode"
        checked={isColor}
        onCheckedChange={toggleColorMode}
        aria-label="Alternar entre impressão colorida e preto e branco"
      />
      <Palette 
        className={cn(
          "h-4 w-4 transition-colors", 
          isColor ? "text-blue-500" : "text-gray-400"
        )} 
      />
    </div>
  );
};

export default PrintOptions;
