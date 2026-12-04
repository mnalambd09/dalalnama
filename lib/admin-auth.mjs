export function isAdminUser(user) {
  if (!user || typeof user !== "object") return false;
  const appMetadata = user.app_metadata;
  if (!appMetadata || typeof appMetadata !== "object") return false;
  return appMetadata.role === "admin"
    || (Array.isArray(appMetadata.roles) && appMetadata.roles.includes("admin"));
}

export function classifyAdminSignIn({ error, user, session }) {
  if (error) return "auth_error";
  if (!user) return "missing_user";
  if (!session) return "missing_session";
  if (!isAdminUser(user)) return "not_admin";
  return "ok";
}
