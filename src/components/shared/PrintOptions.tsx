
import React from 'react';
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Printer, Palette } from "lucide-react";
import { usePrintSettings } from '@/context/PrintContext';
import { cn } from '@/lib/utils';

interface PrintOptionsProps {
  className?: string;
}

const PrintOptions: React.FC<PrintOptionsProps> = ({ className }) => {
  const { colorMode, toggleColorMode } = usePrintSettings();
  const isColor = colorMode === 'color';

  return (
    <div className={cn(
      "flex items-center gap-2 py-1.5 px-3 rounded-full bg-white shadow-sm border transition-all", 
      isColor ? "border-blue-300" : "border-gray-300",
      className
    )}>
      <Printer className="h-3.5 w-3.5 text-gray-600" />
      
      <Label 
        htmlFor="color-mode" 
        className="text-xs font-medium text-gray-700 cursor-pointer"
      >
        Impressão colorida
      </Label>
      
      <Switch
        id="color-mode"
        checked={isColor}
        onCheckedChange={toggleColorMode}
        className="scale-75 data-[state=checked]:bg-blue-500"
        aria-label="Alternar entre impressão colorida e preto e branco"
      />
      
      <Palette 
        className={cn(
          "h-3.5 w-3.5 transition-colors", 
          isColor ? "text-blue-500" : "text-gray-400"
        )} 
      />
    </div>
  );
};

export default PrintOptions;
