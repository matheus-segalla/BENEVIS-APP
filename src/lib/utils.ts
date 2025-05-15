
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Ensures a value is a string, handling null and undefined values
 */
export function safeString(value: any, defaultValue: string = ""): string {
  return value === null || value === undefined ? defaultValue : String(value);
}
