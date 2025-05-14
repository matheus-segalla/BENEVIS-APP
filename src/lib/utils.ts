
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Nova função para detectar modo de impressão
export function isPrintMode() {
  return window.matchMedia('print').matches;
}

// Nova função para aplicar estilos específicos para impressão
export function printStyles(styles: string): string {
  return `@media print { ${styles} }`;
}
