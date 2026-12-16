// Role checks: users may only check their own role; the owner (admin) may check anyone; visitors are refused.
// Runs the real migration SQL in an in-memory Postgres with a stub auth.uid().
import { describe, it, expect, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

const OWNER = "00000000-0000-0000-0000-000000000001";
const EDITOR = "00000000-0000-0000-0000-000000000002";
const USER = "00000000-0000-0000-0000-000000000003";
let db: PGlite;

async function as(uid: string | null, sql: string, role = "authenticated") {
  await db.exec(`reset role; select set_config('test.uid', '${uid ?? ""}', false); set role ${role};`);
  try { return (await db.query<{ v: boolean }>(sql)).rows[0]?.v; } finally { await db.exec("reset role;"); }
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
    create type public.app_role as enum ('admin','moderator','user');
    create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid not null, role app_role not null);
    insert into public.user_roles (user_id, role) values ('${OWNER}','admin'), ('${EDITOR}','moderator');
  `);
  await db.exec(readFileSync("drizzle/migrations/0011_restrict_role_checks.sql", "utf8").replace(/--> statement-breakpoint/g, ""));
});

const hasAdmin = (id: string) => `select public.has_role('${id}', 'admin') as v`;
const isEd = (id: string) => `select public.is_editor('${id}') as v`;

describe("has_role", () => {
  it("owner checking own account is true", async () => expect(await as(OWNER, hasAdmin(OWNER))).toBe(true));
  it("user checking own account without the role is false", async () => expect(await as(USER, hasAdmin(USER))).toBe(false));
  it("user checking the owner's account is false", async () => expect(await as(USER, hasAdmin(OWNER))).toBe(false));
  it("editor checking the owner's account is false", async () => expect(await as(EDITOR, hasAdmin(OWNER))).toBe(false));
  it("owner checking other accounts gets the true answer", async () => {
    expect(await as(OWNER, `select public.has_role('${EDITOR}', 'moderator') as v`)).toBe(true);
    expect(await as(OWNER, hasAdmin(USER))).toBe(false);
  });
  it("visitors cannot run it", async () => expect(as(null, hasAdmin(OWNER), "anon")).rejects.toThrow(/permission denied/));
});

describe("is_editor", () => {
  it("editor checking own account is true", async () => expect(await as(EDITOR, isEd(EDITOR))).toBe(true));
  it("user checking own account is false", async () => expect(await as(USER, isEd(USER))).toBe(false));
  it("user checking an editor's account is false", async () => expect(await as(USER, isEd(EDITOR))).toBe(false));
  it("owner checking an editor's account is true", async () => expect(await as(OWNER, isEd(EDITOR))).toBe(true));
  it("visitors cannot run it", async () => expect(as(null, isEd(EDITOR), "anon")).rejects.toThrow(/permission denied/));
});

const GHOST = "00000000-0000-0000-0000-0000000000ff";
const val = (uid: string | null, sql: string) => as(uid, sql);

describe("missing accounts", () => {
  it("owner checking an account that does not exist gets false", async () => {
    expect(await val(OWNER, hasAdmin(GHOST))).toBe(false);
    expect(await val(OWNER, isEd(GHOST))).toBe(false);
  });
  it("a signed-in account with no roles checking itself gets false", async () => {
    expect(await val(GHOST, hasAdmin(GHOST))).toBe(false);
    expect(await val(GHOST, isEd(GHOST))).toBe(false);
  });
  it("an account with no roles cannot learn about the owner", async () =>
    expect(await val(GHOST, hasAdmin(OWNER))).toBe(false));
});

describe("malformed inputs", () => {
  it("a non-uuid account id is rejected", async () => {
    await expect(val(OWNER, `select public.has_role('not-a-uuid', 'admin') as v`)).rejects.toThrow(/uuid/);
    await expect(val(OWNER, `select public.is_editor('123') as v`)).rejects.toThrow(/uuid/);
  });
  it("an unknown role name is rejected", async () =>
    expect(val(OWNER, `select public.has_role('${OWNER}', 'superuser') as v`)).rejects.toThrow(/app_role/));
  it("an empty account id never says yes", async () => {
    expect(await val(OWNER, `select public.has_role(null, 'admin') as v`)).not.toBe(true);
    expect(await val(USER, `select public.is_editor(null) as v`)).not.toBe(true);
  });
  it("an injection-style role value is rejected", async () =>
    expect(val(USER, `select public.has_role('${USER}', 'admin'' or ''1''=''1') as v`)).rejects.toThrow());
});

describe("role changes", () => {
  const grant = (id: string, role: string) => db.exec(`reset role; insert into public.user_roles (user_id, role) values ('${id}','${role}')`);
  const revoke = (id: string, role: string) => db.exec(`reset role; delete from public.user_roles where user_id='${id}' and role='${role}'`);

  it("a user made editor sees it on their own account, then loses it when removed", async () => {
    await grant(USER, "moderator");
    try {
      expect(await val(USER, isEd(USER))).toBe(true);
      expect(await val(OWNER, isEd(USER))).toBe(true);
    } finally { await revoke(USER, "moderator"); }
    expect(await val(USER, isEd(USER))).toBe(false);
    expect(await val(OWNER, isEd(USER))).toBe(false);
  });
  it("becoming an editor does not let you check other accounts", async () => {
    await grant(USER, "moderator");
    try { expect(await val(USER, hasAdmin(OWNER))).toBe(false); } finally { await revoke(USER, "moderator"); }
  });
  it("a new owner can check others; a removed owner no longer can", async () => {
    await grant(USER, "admin");
    try { expect(await val(USER, isEd(EDITOR))).toBe(true); } finally { await revoke(USER, "admin"); }
    expect(await val(USER, isEd(EDITOR))).toBe(false);
  });
});
