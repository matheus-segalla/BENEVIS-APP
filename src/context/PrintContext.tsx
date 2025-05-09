
import React, { createContext, useContext, useState, useEffect } from 'react';

type ColorMode = 'color' | 'bw';

interface PrintContextType {
  colorMode: ColorMode;
  setColorMode: (mode: ColorMode) => void;
  toggleColorMode: () => void;
}

const PrintContext = createContext<PrintContextType | undefined>(undefined);

export const PrintProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Iniciar com preferência salvada, ou colorido como padrão
  const [colorMode, setColorMode] = useState<ColorMode>(() => {
    const savedMode = localStorage.getItem('print-color-mode');
    return (savedMode as ColorMode) || 'color';
  });

  // Salvar a preferência quando mudar
  useEffect(() => {
    localStorage.setItem('print-color-mode', colorMode);
  }, [colorMode]);

  const toggleColorMode = () => {
    setColorMode(prev => prev === 'color' ? 'bw' : 'color');
  };

  return (
    <PrintContext.Provider value={{ colorMode, setColorMode, toggleColorMode }}>
      {children}
    </PrintContext.Provider>
  );
};

export const usePrintSettings = () => {
  const context = useContext(PrintContext);
  if (context === undefined) {
    throw new Error('usePrintSettings must be used within a PrintProvider');
  }
  return context;
};
