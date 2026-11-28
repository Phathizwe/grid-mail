import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Tailwind classes, merged: what shadcn components and the registries in components.json import. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
