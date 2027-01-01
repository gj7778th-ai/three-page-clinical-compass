// Integration: role rules through the app's real database authorization layer
// (every migration, row rules, owner-only editor functions, delete guard), in an isolated in-memory Postgres.
import { describe, it, expect, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";

const OWNER = "00000000-0000-0000-0000-000000000001";
const EDITOR = "00000000-0000-0000-0000-000000000002";
const USER = "00000000-0000-0000-0000-000000000003";
const NEWBIE = "00000000-0000-0000-0000-000000000004"; // confirmed, no role
const UNCONF = "00000000-0000-0000-0000-000000000005"; // email not confirmed
let db: PGlite;

/** Run SQL as a signed-in account (or visitor when uid is null), like a Data API request. */
async function as<T = Record<string, unknown>>(uid: string | null, sql: string) {
  await db.exec(`reset role; select set_config('test.uid', '${uid ?? ""}', false); set role ${uid ? "authenticated" : "anon"};`);
  try { return (await db.query<T>(sql)).rows; } finally { await db.exec("reset role;"); }
}
const admin = (sql: string) => db.exec(`reset role; ${sql}`);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; grant usage on schema auth to anon, authenticated, service_role;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz);
    create schema storage;
    grant usage on schema storage to anon, authenticated, service_role;
    create table storage.objects (bucket_id text, name text, owner_id text);
    grant select, insert, delete on storage.objects to anon, authenticated, service_role;
    alter table storage.objects enable row level security;
    create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'),1)-1] $$;
  `);
  for (const f of readdirSync("drizzle/migrations").filter((f) => f.endsWith(".sql")).sort())
    await db.exec(readFileSync(`drizzle/migrations/${f}`, "utf8").replace(/--> statement-breakpoint/g, ""));
  await admin(`
    insert into auth.users values
      ('${OWNER}','owner@test.au',now()), ('${EDITOR}','editor@test.au',now()),
      ('${USER}','user@test.au',now()), ('${NEWBIE}','new@test.au',now()), ('${UNCONF}','unconf@test.au',null);
    insert into public.user_roles (user_id, role) values ('${OWNER}','admin'), ('${EDITOR}','moderator');
  `);
});

describe("role list (user_roles)", () => {
  it("each account sees only its own roles", async () => {
    expect(await as(USER, "select * from public.user_roles")).toHaveLength(0);
    expect((await as<{ role: string }>(EDITOR, "select role from public.user_roles")).map((r) => r.role)).toEqual(["moderator"]);
    expect((await as<{ user_id: string }>(OWNER, "select user_id from public.user_roles")).map((r) => r.user_id)).toEqual([OWNER]);
  });
  it("nobody can grant themselves a role", async () => {
    await expect(as(USER, `insert into public.user_roles (user_id, role) values ('${USER}','admin')`)).rejects.toThrow(/permission denied/);
    await expect(as(EDITOR, `update public.user_roles set role='admin' where user_id='${EDITOR}'`)).rejects.toThrow(/permission denied/);
  });
  it("visitors cannot read roles", async () =>
    expect(as(null, "select * from public.user_roles")).rejects.toThrow(/permission denied/));
});

describe("editor management (list/add/remove editors)", () => {
  it("owner lists editors with emails", async () =>
    expect(await as(OWNER, "select * from public.list_editors()")).toEqual([{ user_id: EDITOR, email: "editor@test.au" }]));
  it("editors, users and visitors cannot list editors", async () => {
    await expect(as(EDITOR, "select * from public.list_editors()")).rejects.toThrow(/Owner only/);
    await expect(as(USER, "select * from public.list_editors()")).rejects.toThrow(/Owner only/);
    await expect(as(null, "select * from public.list_editors()")).rejects.toThrow(/permission denied/);
  });
  it("only the owner can add or remove editors", async () => {
    await expect(as(EDITOR, "select public.add_editor('user@test.au')")).rejects.toThrow(/Owner only/);
    await expect(as(USER, "select public.add_editor('user@test.au')")).rejects.toThrow(/Owner only/);
    await expect(as(USER, `select public.remove_editor('${EDITOR}')`)).rejects.toThrow(/Owner only/);
    await expect(as(null, "select public.add_editor('user@test.au')")).rejects.toThrow(/permission denied/);
  });
  it("owner cannot add an unconfirmed or missing account", async () => {
    await expect(as(OWNER, "select public.add_editor('unconf@test.au')")).rejects.toThrow(/confirmed/);
    await expect(as(OWNER, "select public.add_editor('nobody@test.au')")).rejects.toThrow(/confirmed/);
  });
  it("adding then removing an editor changes what that account can do", async () => {
    await as(OWNER, "select public.add_editor('  NEW@test.au ')");
    expect(await as<{ v: boolean }>(NEWBIE, `select public.is_editor('${NEWBIE}') as v`)).toEqual([{ v: true }]);
    await as(NEWBIE, `insert into public.presentation_review_log (presentation_number) values ('P1')`);
    await as(OWNER, `select public.remove_editor('${NEWBIE}')`);
    await expect(as(NEWBIE, `insert into public.presentation_review_log (presentation_number) values ('P2')`)).rejects.toThrow(/row-level security/);
  });
});

describe("role checks called directly", () => {
  it("users cannot probe other accounts; owner can", async () => {
    expect(await as(USER, `select public.has_role('${OWNER}','admin') as v`)).toEqual([{ v: false }]);
    expect(await as(EDITOR, `select public.is_editor('${OWNER}') as v`)).toEqual([{ v: false }]);
    expect(await as(OWNER, `select public.is_editor('${EDITOR}') as v`)).toEqual([{ v: true }]);
  });
});

describe("tables guarded by roles", () => {
  it("editors can save sheet changes; plain users cannot", async () => {
    await as(EDITOR, `insert into public.content_overrides (kind, key, body) values ('pres','1','x')`);
    await expect(as(USER, `insert into public.content_overrides (kind, key, body) values ('pres','2','x')`)).rejects.toThrow(/row-level security/);
  });
  it("only the owner can withdraw a sheet", async () => {
    await expect(as(EDITOR, `update public.content_overrides set deleted=true where key='1'`)).rejects.toThrow(/Only the owner/);
    await as(OWNER, `update public.content_overrides set deleted=true where key='1'`);
  });
  it("owner can delete/restore guides and atlas pictures; editors and readers cannot", async () => {
    for (const kind of ['guide', 'presentation', 'reference', 'pathway', 'atlas-picture']) {
      await as(OWNER, `insert into public.content_overrides (kind,key,deleted) values ('${kind}','curation-test',true)`);
      // Readers learn only that the page is removed; the saved row itself is closed to them.
      expect(await as(USER, `select deleted from public.content_overrides where kind='${kind}' and key='curation-test'`)).toEqual([]);
      expect(await as(null, `select key from public.withdrawn_overrides('${kind}') where key='curation-test'`)).toEqual([{ key: "curation-test" }]);
      await expect(as(EDITOR, `update public.content_overrides set deleted=false where kind='${kind}' and key='curation-test'`)).rejects.toThrow(/Only the owner/);
      await expect(as(USER, `insert into public.content_overrides (kind,key,deleted) values ('${kind}','user-delete',true)`)).rejects.toThrow();
      await as(OWNER, `update public.content_overrides set deleted=false where kind='${kind}' and key='curation-test'`);
      expect(await as(OWNER, `select deleted from public.content_overrides where kind='${kind}' and key='curation-test'`)).toEqual([{ deleted: false }]);
    }
  });
  it("review log and picture requests are editor-only", async () => {
    expect(await as(USER, "select * from public.presentation_review_log")).toHaveLength(0);
    expect((await as(EDITOR, "select * from public.presentation_review_log")).length).toBeGreaterThan(0);
    await expect(as(USER, `insert into public.picture_edit_requests (picture_url, page_path, instruction) values ('u','/p','fix it')`)).rejects.toThrow(/row-level security/);
    await as(EDITOR, `insert into public.picture_edit_requests (picture_url, page_path, instruction) values ('u','/p','fix it')`);
    expect(await as(USER, "select * from public.picture_edit_requests")).toHaveLength(0);
  });
});

describe("account data", () => {
  it("only the owner can list, upload or delete original upload backups", async () => {
    await as(OWNER, `insert into storage.objects (bucket_id,name,owner_id) values ('uploads-archive','backup.zip','${OWNER}')`);
    expect(await as(OWNER, "select name from storage.objects where bucket_id='uploads-archive'")).toEqual([{ name: "backup.zip" }]);
    for (const uid of [EDITOR, USER, null]) {
      expect(await as(uid, "select name from storage.objects where bucket_id='uploads-archive'")).toHaveLength(0);
      await expect(as(uid, "insert into storage.objects (bucket_id,name) values ('uploads-archive','forbidden.zip')")).rejects.toThrow(/row-level security/);
      await as(uid, "delete from storage.objects where bucket_id='uploads-archive'");
    }
    expect(await as(OWNER, "select name from storage.objects where bucket_id='uploads-archive'")).toHaveLength(1);
    await as(OWNER, "delete from storage.objects where bucket_id='uploads-archive'");
    expect(await as(OWNER, "select name from storage.objects where bucket_id='uploads-archive'")).toHaveLength(0);
  });
  it("practice scores are private and can't be written for someone else", async () => {
    await as(USER, `insert into public.emq_attempts (user_id, set_id) values ('${USER}','s1')`);
    expect(await as(EDITOR, "select * from public.emq_attempts")).toHaveLength(0);
    expect(await as(OWNER, "select * from public.emq_attempts")).toHaveLength(0);
    await expect(as(EDITOR, `insert into public.emq_attempts (user_id, set_id) values ('${USER}','s2')`)).rejects.toThrow(/row-level security/);
  });
  it("impossible practice scores are refused", async () => {
    await expect(as(USER, `insert into public.emq_attempts (user_id, set_id, score, total, keys) values ('${USER}','s3', 9, 2, '["A","B"]')`)).rejects.toThrow(/score_bounds/);
    await expect(as(USER, `insert into public.emq_attempts (user_id, set_id, score, total, keys) values ('${USER}','s4', 1, 5, '["A"]')`)).rejects.toThrow(/score_bounds/);
    await as(USER, `insert into public.emq_attempts (user_id, set_id, score, total, keys, picks) values ('${USER}','s5', 1, 2, '["A","B"]', '["A","C"]')`);
  });
  it("subscriptions are visible only to their account and not writable by users", async () => {
    await admin(`insert into public.subscriptions (user_id, stripe_subscription_id, stripe_customer_id, product_id, price_id) values ('${USER}','s','c','p','pr')`);
    expect(await as(USER, "select * from public.subscriptions")).toHaveLength(1);
    expect(await as(OWNER, "select * from public.subscriptions")).toHaveLength(0);
    await expect(as(USER, `update public.subscriptions set status='active'`)).rejects.toThrow(/permission denied/);
  });
  it("saved station attempts are closed to direct access", async () =>
    expect(as(USER, "select * from public.exemplar_station_attempts")).rejects.toThrow(/permission denied/));
  it("front page projects: everyone reads visible cards, only the owner changes them", async () => {
    expect((await as(null, "select title from public.hub_projects")).length).toBeGreaterThan(0);
    await expect(as(EDITOR, "insert into public.hub_projects (title) values ('x')")).rejects.toThrow();
    await as(OWNER, "insert into public.hub_projects (title, hidden) values ('Secret', true)");
    expect(await as(USER, "select 1 from public.hub_projects where title = 'Secret'")).toHaveLength(0);
    expect(await as(OWNER, "select 1 from public.hub_projects where title = 'Secret'")).toHaveLength(1);
  });
});

describe("source book review approval and rollback", () => {
  const sheetKey = "book-review-test";
  const applySql = (expectedStamp = "null", expectedBody = "null") => `select public.apply_source_book_review('procedure','${sheetKey}',${expectedStamp},${expectedBody},'{"text":"approved correction"}','{"title":"Test reference","scope":"Chapter one"}'::jsonb,'[{"page":"PDF page 1","before":"old","after":"new"}]'::jsonb) as id`;
  it("rejects unauthorised reviewers and atomically logs approved owner edits", async () => {
    await expect(as(EDITOR, applySql())).rejects.toThrow(/Owner only/);
    await expect(as(USER, applySql())).rejects.toThrow(/Owner only/);
    await expect(as(null, applySql())).rejects.toThrow(/permission denied/);
    expect(await as(OWNER, "select * from public.source_book_reviews")).toHaveLength(0);
    const run = (await as<{ id: string }>(OWNER, applySql()))[0]!;
    expect(run.id).toBeTruthy();
    const stored = (await as<{ body: string }>(OWNER, `select body from public.content_overrides where kind='procedure' and key='${sheetKey}'`))[0]!;
    expect(stored.body).toContain("approved correction");
    expect(await as(EDITOR, "select * from public.source_book_reviews")).toHaveLength(0);
    await expect(as(OWNER, applySql())).rejects.toThrow(/changed since comparison/);
    await expect(as(EDITOR, `select public.undo_source_book_review('${run.id}')`)).rejects.toThrow(/Owner only/);
    await as(OWNER, `select public.undo_source_book_review('${run.id}')`);
    const rolled = (await as<{ body: string | null }>(OWNER, `select body from public.content_overrides where kind='procedure' and key='${sheetKey}'`))[0]!;
    expect(rolled.body).toBeNull();
  });
  it("refuses rollback after a later manual edit", async () => {
    const row = (await as<{ updated_at: string }>(OWNER, `select updated_at::text from public.content_overrides where kind='procedure' and key='${sheetKey}'`))[0]!;
    const run = (await as<{ id: string }>(OWNER, applySql(`'${row.updated_at}'`)))[0]!;
    await as(OWNER, `update public.content_overrides set body='later edit', updated_at=clock_timestamp() where kind='procedure' and key='${sheetKey}'`);
    await expect(as(OWNER, `select public.undo_source_book_review('${run.id}')`)).rejects.toThrow(/later edits/);
  });
});


describe("distinct picture deletion", () => {
  it("only the owner can clear a picture and neither file nor caption remains in the slot", async () => {
    await as(OWNER, `insert into public.picture_overrides (page_path,picture_key,action,object_path,caption,updated_by) values ('/exam/knee','delete-test','replace','teaching/example.png','Old picture','${OWNER}')`);
    await expect(as(EDITOR, `update public.picture_overrides set action='delete',object_path=null,caption=null,updated_by='${EDITOR}' where picture_key='delete-test'`)).rejects.toThrow(/row-level security/);
    await as(OWNER, `update public.picture_overrides set action='delete',object_path=null,caption=null,updated_by='${OWNER}' where picture_key='delete-test'`);
    expect(await as(OWNER, "select action,object_path,caption from public.picture_overrides where picture_key='delete-test'" )).toEqual([{action:'delete',object_path:null,caption:null}]);
    await expect(as(OWNER, `update public.picture_overrides set caption='Retained' where picture_key='delete-test'`)).rejects.toThrow(/picture_delete_clears_slot/);
  });
  it("added signs: everyone reads visible ones, editors add and hide, only the owner deletes", async () => {
    const row = (by: string, name: string) => `insert into public.sign_additions (page_slug,section_id,name,created_by) values ('clinical-signs-physical','block-test','${name}','${by}')`;
    await expect(as(USER, row(USER, "Reader sign"))).rejects.toThrow(/row-level security/);
    await expect(as(null, row(OWNER, "Visitor sign"))).rejects.toThrow(/permission denied/);
    await expect(as(EDITOR, row(OWNER, "Wrong author"))).rejects.toThrow(/row-level security/);
    await as(EDITOR, row(EDITOR, "Editor sign"));
    await as(OWNER, row(OWNER, "Owner sign"));
    expect(await as(null, "select name from public.sign_additions order by name")).toEqual([{ name: "Editor sign" }, { name: "Owner sign" }]);
    await as(USER, "update public.sign_additions set name='Changed' where name='Owner sign'");
    await as(EDITOR, "update public.sign_additions set hidden=true where name='Owner sign'");
    expect(await as(null, "select name from public.sign_additions")).toEqual([{ name: "Editor sign" }]);
    expect(await as(USER, "select name from public.sign_additions")).toEqual([{ name: "Editor sign" }]);
    expect(await as(EDITOR, "select name from public.sign_additions order by name")).toEqual([{ name: "Editor sign" }, { name: "Owner sign" }]);
    await as(EDITOR, "delete from public.sign_additions where name='Editor sign'");
    expect(await as(OWNER, "select count(*)::int as n from public.sign_additions")).toEqual([{ n: 2 }]);
    await as(OWNER, "delete from public.sign_additions where name='Editor sign'");
    expect(await as(OWNER, "select name from public.sign_additions")).toEqual([{ name: "Owner sign" }]);
  });
});

describe("security hardening, 1 Jan 2027", () => {
  it("removed pages keep their saved text and review note from visitors and readers", async () => {
    await as(OWNER, `insert into public.content_overrides (kind,key,body,review_note,status,deleted) values ('guide','withdrawn-guide','<p>withdrawn text</p>','private note','reviewed',true)`);
    for (const uid of [null, USER]) {
      expect(await as(uid, "select body from public.content_overrides where key='withdrawn-guide'")).toEqual([]);
      expect(await as(uid, "select * from public.withdrawn_overrides('guide') where key='withdrawn-guide'")).toEqual([{ kind: "guide", key: "withdrawn-guide" }]);
    }
    expect(await as(EDITOR, "select body from public.content_overrides where key='withdrawn-guide'")).toEqual([{ body: "<p>withdrawn text</p>" }]);
    await as(OWNER, "update public.content_overrides set deleted=false where key='withdrawn-guide'");
    expect(await as(null, "select body from public.content_overrides where key='withdrawn-guide'")).toEqual([{ body: "<p>withdrawn text</p>" }]);
    expect(await as(null, "select * from public.withdrawn_overrides('guide') where key='withdrawn-guide'")).toEqual([]);
  });
  it("a last-reviewed time cannot be later than the moment it is saved", async () => {
    await as(EDITOR, `insert into public.content_overrides (kind,key,status,reviewed_at) values ('presentation','future-review','reviewed', now() + interval '5 years')`);
    expect(await as(null, "select reviewed_at <= now() as ok from public.content_overrides where key='future-review'")).toEqual([{ ok: true }]);
    await as(EDITOR, "update public.content_overrides set reviewed_at = now() + interval '1 year' where key='future-review'");
    expect(await as(null, "select reviewed_at <= now() as ok from public.content_overrides where key='future-review'")).toEqual([{ ok: true }]);
  });
  it("review log dates cannot be in the future or out of order", async () => {
    const row = (on: string, due: string) => `insert into public.presentation_review_log (presentation_number, reviewed_on, changes, follow_up, follow_up_due) values ('26', ${on}, 'c', 'f', ${due})`;
    await expect(as(EDITOR, row("current_date + 30", "null"))).rejects.toThrow(/cannot be in the future/);
    await expect(as(EDITOR, row("current_date - 10", "current_date - 20"))).rejects.toThrow(/earlier than the review date/);
    await as(EDITOR, row("current_date - 10", "current_date + 60"));
    await expect(as(EDITOR, "update public.presentation_review_log set reviewed_on = current_date + 400 where presentation_number='26'")).rejects.toThrow(/cannot be in the future/);
  });
  it("an editor cannot take over and delete another editor's picture request", async () => {
    await as(OWNER, `insert into public.picture_edit_requests (picture_url, page_path, instruction) values ('owner-pic','/p','owner request')`);
    await as(EDITOR, `update public.picture_edit_requests set created_by='${EDITOR}', created_at='2000-01-01', status='done' where picture_url='owner-pic'`);
    expect(await as(OWNER, "select created_by, status, created_at > '2001-01-01' as kept from public.picture_edit_requests where picture_url='owner-pic'")).toEqual([{ created_by: OWNER, status: "done", kept: true }]);
    await as(EDITOR, "delete from public.picture_edit_requests where picture_url='owner-pic'");
    expect(await as(OWNER, "select count(*)::int as n from public.picture_edit_requests where picture_url='owner-pic'")).toEqual([{ n: 1 }]);
  });
  it("an editor cannot change who added a sign or when, so its place in the list stays", async () => {
    await as(OWNER, `insert into public.sign_additions (page_slug,section_id,name,created_by) values ('clinical-signs-physical','order-test','Pinned sign','${OWNER}')`);
    await as(EDITOR, `update public.sign_additions set created_at='2000-01-01', created_by='${EDITOR}', name='Pinned sign edited' where name='Pinned sign'`);
    expect(await as(OWNER, "select created_by, created_at > '2001-01-01' as kept from public.sign_additions where name='Pinned sign edited'")).toEqual([{ created_by: OWNER, kept: true }]);
  });
  it("a removed editor can no longer open the teaching files they uploaded", async () => {
    await as(OWNER, `select public.add_editor('new@test.au')`);
    await as(NEWBIE, `insert into storage.objects (bucket_id,name,owner_id) values ('guide-pictures','teaching/former.png','${NEWBIE}')`);
    expect(await as(NEWBIE, "select name from storage.objects where name='teaching/former.png'")).toEqual([{ name: "teaching/former.png" }]);
    await as(OWNER, `select public.remove_editor('${NEWBIE}')`);
    expect(await as(NEWBIE, "select name from storage.objects where name='teaching/former.png'")).toEqual([]);
  });
});
