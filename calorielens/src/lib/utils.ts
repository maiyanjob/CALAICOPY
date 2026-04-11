import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCalories(cals: number): string {
  return Math.round(cals).toString();
}

export function formatMacro(grams: number): string {
  return `${Math.round(grams)}g`;
}
