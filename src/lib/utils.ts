import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { UserRole } from "@/types/user";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getUserRolesFromCookie(): UserRole[] {
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith("USER_ROLE="));
  if (!match) return [];
  return decodeURIComponent(match.split("=")[1]).split(",") as UserRole[];
}

export function hasRole(role: UserRole): boolean {
  return getUserRolesFromCookie().includes(role);
}
