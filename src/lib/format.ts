
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number | string): string {
  // Convert value to number if it's a string
  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  
  // Check if it's a valid number
  if (isNaN(numValue)) return 'R$ 0,00';
  
  // Format the currency using Intl.NumberFormat
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2
  }).format(numValue);
}

export function formatDate(date: Date | string): string {
  // Convert string to Date if needed
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  // Format the date
  return new Intl.DateTimeFormat('pt-BR').format(dateObj);
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function getPrintModeClass(colorMode: 'color' | 'bw'): string {
  return `print-mode-${colorMode}`;
}
