
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Safely get a string value from an object that might be null or undefined
 * @param value The value to check
 * @param defaultValue Default value to return if value is null or undefined
 * @returns A string value
 */
export function safeString(value: string | null | undefined, defaultValue: string = ''): string {
  return value === null || value === undefined ? defaultValue : value;
}
