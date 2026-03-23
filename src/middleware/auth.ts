import { redirect } from "react-router-dom"
import { getUserRolesFromCookie, type UserRole } from "@/lib/utils"
import { ROUTES } from "@/routes"

/**
 * Middleware that requires the user to be authenticated (any role).
 * Redirects to /login if no USER_ROLE cookie is found.
 */
export async function requireAuth() {
  const roles = getUserRolesFromCookie()
  if (roles.length === 0) {
    throw redirect(ROUTES.LOGIN)
  }
}

/**
 * Middleware that requires the user to have at least one of the given roles.
 * Redirects to /login if not authenticated, to / if authenticated but missing role.
 */
export function requireRole(...allowed: UserRole[]) {
  return async () => {
    const roles = getUserRolesFromCookie()
    if (roles.length === 0) {
      throw redirect(ROUTES.LOGIN)
    }
    if (!allowed.some((r) => roles.includes(r))) {
      throw redirect(ROUTES.HOME)
    }
  }
}

/**
 * Middleware that prevents authenticated users from accessing guest-only pages
 * (login, register). Redirects to / if already logged in.
 */
export async function guestOnly() {
  const roles = getUserRolesFromCookie()
  if (roles.length > 0) {
    if (roles.includes("ROLE_ADMIN")) {
      throw redirect(ROUTES.ADMIN.PROFESSIONALS)
    }
    throw redirect(ROUTES.HOME)
  }
}
