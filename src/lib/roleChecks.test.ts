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
