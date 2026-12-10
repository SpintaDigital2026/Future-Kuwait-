// Supabase project used by the site (FCC, project ref hhhwbinezpuzocjbztgk).
//
// The URL and publishable key are public by design: they ship to every visitor's browser,
// and the database is protected by row-level security policies. They are set here in code
// so the site does not depend on hosting environment variables (old values on the host
// pointed at a deleted project and would otherwise override these).
//
// NEVER put the service role / secret key in this file or anywhere in the repository.
export const SUPABASE_URL = "https://hhhwbinezpuzocjbztgk.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_gpfDZgXlx-mRzkqZl6ZOQg_n7itm7_T";
export const SUPABASE_PROJECT_REF = "hhhwbinezpuzocjbztgk";

/**
 * Service role key for server-only admin actions (creating admin users).
 * Read from FCC_SUPABASE_SERVICE_ROLE_KEY only, so a stale key for the old project
 * left on the host is never picked up. Returns undefined when not configured.
 */
export function serviceRoleKey(): string | undefined {
  const key = process.env.FCC_SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return undefined;
  // Legacy JWT keys name their project: ignore one that belongs to another project.
  if (key.startsWith("eyJ")) {
    try {
      const payload = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString("utf8"));
      if (payload.ref !== SUPABASE_PROJECT_REF || payload.role !== "service_role") return undefined;
    } catch {
      return undefined;
    }
  }
  return key;
}
