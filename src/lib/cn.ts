import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Assemble des classes Tailwind : ignore les valeurs vides et, en cas de conflit
 * (ex. "p-4" puis "p-6"), garde la dernière. Permet de surcharger le style d'un
 * composant ui/ via sa prop className.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
