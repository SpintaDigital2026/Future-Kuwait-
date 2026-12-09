import { createClient } from "@supabase/supabase-js";

const URL_ = process.env.SUPABASE_URL;
const ANON = process.env.SUPABASE_PUBLISHABLE_KEY;
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
const opts = { auth: { persistSession: false, autoRefreshToken: false } };

const anon = createClient(URL_, ANON, opts);
const admin = createClient(URL_, SERVICE, opts);

const results = [];
async function test(group, name, fn) {
  try {
    const detail = await fn();
    results.push({ group, name, ok: true, detail: detail ?? "" });
  } catch (e) {
    results.push({ group, name, ok: false, detail: e?.message ?? String(e) });
  }
}
const must = (cond, msg) => { if (!cond) throw new Error(msg); };

const stamp = Date.now();
const cleanup = [];

// ---------- 1. Connectivity & env ----------
await test("Config", "Env vars present", () => {
  const vars = { SUPABASE_URL: URL_, SUPABASE_PUBLISHABLE_KEY: ANON, SERVICE_ROLE: SERVICE,
    VITE_SUPABASE_URL: process.env.VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY: process.env.VITE_SUPABASE_PUBLISHABLE_KEY };
  const missing = Object.entries(vars).filter(([, v]) => !v).map(([k]) => k);
  must(!missing.length, "missing: " + missing.join(", "));
  must(process.env.VITE_SUPABASE_URL === URL_, "VITE_SUPABASE_URL differs from SUPABASE_URL");
  must(process.env.VITE_SUPABASE_PUBLISHABLE_KEY === ANON, "VITE key differs from server key");
  return "all set and consistent";
});
await test("Config", "Auth server reachable", async () => {
  const r = await fetch(`${URL_}/auth/v1/health`, { headers: { apikey: ANON } });
  must(r.ok, `HTTP ${r.status}`);
  return `HTTP ${r.status}`;
});
await test("Config", "Service role key valid", async () => {
  const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
  if (error) throw error;
  return `${data.users.length} auth users`;
});

// ---------- 2. Tables exist (service role) ----------
const tables = ["blogs", "case_studies", "events", "white_papers", "glossary_terms",
  "contact_enquiries", "user_roles", "admin_invites", "profiles"];
for (const t of tables) {
  await test("Tables", `${t} exists`, async () => {
    const { count, error } = await admin.from(t).select("*", { count: "exact", head: true });
    if (error) throw error;
    let extra = "";
    if (["blogs", "case_studies", "events", "white_papers", "glossary_terms"].includes(t)) {
      const { count: pub } = await admin.from(t).select("*", { count: "exact", head: true }).eq("status", "published");
      extra = `, ${pub} published`;
    }
    return `${count} rows${extra}`;
  });
}

// ---------- 3. Public (anon) reads — what website visitors see ----------
for (const t of ["blogs", "case_studies", "events", "white_papers", "glossary_terms"]) {
  await test("Public reads", `${t}: published visible to visitors`, async () => {
    const { data, error } = await anon.from(t).select("id, status");
    if (error) throw error;
    must(data.every((r) => r.status === "published"), "draft rows leaked to anon!");
    return `${data.length} visible, no drafts leaked`;
  });
}
await test("Public reads", "RPC list_booked_contact_slots", async () => {
  const { data, error } = await anon.rpc("list_booked_contact_slots");
  if (error) throw error;
  return `${data.length} booked slots`;
});

// ---------- 4. Security (RLS) — anon must be blocked ----------
await test("Security", "Visitors cannot read contact_enquiries", async () => {
  const { data, error } = await anon.from("contact_enquiries").select("id");
  must(error || data.length === 0, `anon read ${data?.length} enquiries!`);
  return "blocked";
});
await test("Security", "Visitors cannot read user_roles / admin_invites", async () => {
  const a = await anon.from("user_roles").select("id");
  const b = await anon.from("admin_invites").select("id");
  must((a.error || a.data.length === 0) && (b.error || b.data.length === 0), "anon can read roles/invites!");
  return "blocked";
});
await test("Security", "Visitors cannot write blogs", async () => {
  const { error } = await anon.from("blogs").insert({ slug: `anon-${stamp}`, title: "x" });
  must(error, "anon inserted a blog!");
  return "blocked";
});

// ---------- 5. Contact form insert (as visitor) ----------
await test("Contact form", "Visitor can submit a message", async () => {
  const email = `integration-test-${stamp}@example.com`;
  const { error } = await anon.from("contact_enquiries").insert({
    kind: "message", name: "Integration Test", email, message: "automated test - safe to delete",
  });
  if (error) throw error;
  cleanup.push(() => admin.from("contact_enquiries").delete().eq("email", email));
  return "insert ok (removed after test)";
});
await test("Contact form", "Double-booking same slot is rejected", async () => {
  const email = `integration-test-booking-${stamp}@example.com`;
  const row = { kind: "booking", name: "Integration Test", email, message: "test",
    preferred_date: "2099-01-01", preferred_time: `T${stamp}` };
  cleanup.push(() => admin.from("contact_enquiries").delete().eq("email", email));
  const first = await anon.from("contact_enquiries").insert(row);
  if (first.error) throw first.error;
  const second = await anon.from("contact_enquiries").insert(row);
  must(second.error?.code === "23505", "second booking was not rejected: " + (second.error?.message ?? "inserted"));
  return "unique slot constraint works";
});

// ---------- 6. Storage ----------
await test("Storage", "Bucket 'resources' exists", async () => {
  const { data, error } = await admin.storage.getBucket("resources");
  if (error) throw error;
  return `public=${data.public}`;
});
await test("Storage", "Visitors can create signed URLs (cover images)", async () => {
  const { data: files, error } = await admin.storage.from("resources").list("", { limit: 5 });
  if (error) throw error;
  const folder = files.find((f) => !f.id);
  let path = files.find((f) => f.id)?.name;
  if (!path && folder) {
    const { data: inner } = await admin.storage.from("resources").list(folder.name, { limit: 5 });
    const f = inner?.find((x) => x.id);
    if (f) path = `${folder.name}/${f.name}`;
  }
  if (!path) return "bucket empty - nothing to sign (skipped)";
  const { data, error: e2 } = await anon.storage.from("resources").createSignedUrl(path, 60);
  if (e2) throw e2;
  const r = await fetch(data.signedUrl);
  must(r.ok, `signed URL fetch HTTP ${r.status}`);
  return `signed + downloaded ${path}`;
});
await test("Storage", "Visitors cannot upload", async () => {
  const { error } = await anon.storage.from("resources").upload(`anon-test-${stamp}.txt`, new Blob(["x"]));
  if (!error) { await admin.storage.from("resources").remove([`anon-test-${stamp}.txt`]); }
  must(error, "anon upload succeeded!");
  return "blocked";
});

// ---------- 7. Auth + admin flows with temporary users ----------
const pw = `Test-${stamp}-Pw!`;
async function makeUser(tag, isAdmin) {
  const email = `integration-test-${tag}-${stamp}@example.com`;
  const { data, error } = await admin.auth.admin.createUser({ email, password: pw, email_confirm: true });
  if (error) throw error;
  cleanup.push(() => admin.auth.admin.deleteUser(data.user.id));
  if (isAdmin) {
    const { error: e } = await admin.from("user_roles").insert({ user_id: data.user.id, role: "admin" });
    if (e) throw e;
  }
  const client = createClient(URL_, ANON, opts);
  const { data: s, error: se } = await client.auth.signInWithPassword({ email, password: pw });
  if (se) throw se;
  return { id: data.user.id, email, client, token: s.session.access_token };
}

let normal, boss;
await test("Auth", "Create user + sign in with password", async () => {
  normal = await makeUser("user", false);
  return "sign-in ok";
});
await test("Auth", "Signup trigger creates profile row", async () => {
  must(normal, "no user");
  const { data, error } = await admin.from("profiles").select("id").eq("id", normal.id).maybeSingle();
  if (error) throw error;
  must(data, "profile not created by handle_new_user trigger");
  return "profile created";
});
await test("Auth", "JWT verification (getClaims, used by server middleware)", async () => {
  must(normal, "no user");
  const { data, error } = await anon.auth.getClaims(normal.token);
  if (error) throw error;
  must(data?.claims?.sub === normal.id, "claims sub mismatch");
  return "token verified";
});
await test("Auth", "has_role returns false for non-admin", async () => {
  must(normal, "no user");
  const { data, error } = await normal.client.rpc("has_role", { _user_id: normal.id, _role: "admin" });
  if (error) throw error;
  must(data === false, "expected false");
  return "false";
});
await test("Auth", "Non-admin cannot write blogs", async () => {
  must(normal, "no user");
  const { error } = await normal.client.from("blogs").insert({ slug: `nonadmin-${stamp}`, title: "x" });
  must(error, "non-admin inserted a blog!");
  return "blocked";
});

await test("Admin", "Create admin user + has_role true", async () => {
  boss = await makeUser("admin", true);
  const { data, error } = await boss.client.rpc("has_role", { _user_id: boss.id, _role: "admin" });
  if (error) throw error;
  must(data === true, "expected true");
  return "true";
});

const content = {
  blogs: { title: "IT blog" },
  case_studies: { title: "IT case study" },
  events: { title: "IT event", start_at: new Date().toISOString() },
  white_papers: { title: "IT white paper" },
  glossary_terms: { term: "IT term", short_definition: "test" },
};
for (const [t, extra] of Object.entries(content)) {
  await test("Admin", `${t}: create / update / delete draft`, async () => {
    must(boss, "no admin");
    const slug = `integration-test-${t}-${stamp}`;
    const { data: row, error } = await boss.client.from(t).insert({ slug, status: "draft", ...extra }).select("id").single();
    if (error) throw error;
    cleanup.push(() => admin.from(t).delete().eq("id", row.id));
    const { error: ue } = await boss.client.from(t).update({ meta_title: "updated" }).eq("id", row.id);
    if (ue) throw ue;
    const { data: leaked } = await anon.from(t).select("id").eq("id", row.id);
    must(!leaked?.length, "draft visible to visitors!");
    const { error: de } = await boss.client.from(t).delete().eq("id", row.id);
    if (de) throw de;
    return "insert/update/delete ok, draft hidden from public";
  });
}
await test("Admin", "Read contact enquiries", async () => {
  must(boss, "no admin");
  const { data, error } = await boss.client.from("contact_enquiries").select("id");
  if (error) throw error;
  return `${data.length} enquiries`;
});
await test("Admin", "Manage admin_invites", async () => {
  must(boss, "no admin");
  const email = `integration-test-invite-${stamp}@example.com`;
  const { data, error } = await boss.client.from("admin_invites").insert({ email, invited_by: boss.id }).select("id").single();
  if (error) throw error;
  cleanup.push(() => admin.from("admin_invites").delete().eq("email", email));
  const { error: de } = await boss.client.from("admin_invites").delete().eq("id", data.id);
  if (de) throw de;
  return "insert/delete ok";
});
await test("Admin", "Upload / sign / delete file in storage", async () => {
  must(boss, "no admin");
  const path = `integration-test/${stamp}.txt`;
  const { error } = await boss.client.storage.from("resources").upload(path, new Blob(["hello"], { type: "text/plain" }));
  if (error) throw error;
  cleanup.push(() => admin.storage.from("resources").remove([path]));
  const { data: s, error: se } = await boss.client.storage.from("resources").createSignedUrl(path, 60);
  if (se) throw se;
  const txt = await (await fetch(s.signedUrl)).text();
  must(txt === "hello", "download mismatch");
  const { error: re } = await boss.client.storage.from("resources").remove([path]);
  if (re) throw re;
  return "upload/download/delete ok";
});

// ---------- 8. Email (Resend) — key check only, no email sent ----------
await test("Email", "Resend API key valid", async () => {
  const key = process.env.RESEND_API_KEY;
  if (!key) return "not configured (skipped)";
  const r = await fetch("https://api.resend.com/domains", { headers: { Authorization: `Bearer ${key}` } });
  const body = await r.json().catch(() => ({}));
  if (r.ok) return `valid; domains: ${(body.data ?? []).map((d) => `${d.name}(${d.status})`).join(", ") || "none"}`;
  if (body.name === "restricted_api_key") return "valid (send-only key)";
  throw new Error(`HTTP ${r.status}: ${body.message ?? ""}`);
});

// ---------- cleanup ----------
for (const fn of cleanup.reverse()) { try { await fn(); } catch {} }
const { data: leftover } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
const left = leftover.users.filter((u) => u.email?.includes(`-${stamp}@example.com`)).length;

let group = "";
for (const r of results) {
  if (r.group !== group) { group = r.group; console.log(`\n== ${group} ==`); }
  console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}  —  ${r.detail}`);
}
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} passed. Leftover test users: ${left}`);
