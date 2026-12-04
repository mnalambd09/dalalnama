export type AdminSignInFailure = "auth_error" | "missing_user" | "missing_session" | "not_admin" | "ok";
export function isAdminUser(user: unknown): boolean;
export function classifyAdminSignIn(input: { error: unknown; user: unknown; session: unknown }): AdminSignInFailure;
