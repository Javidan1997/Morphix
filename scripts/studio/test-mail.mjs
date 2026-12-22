// Local integration test. The queue, SQL and trigger run in Postgres.
// pg_net, pg_cron and Vault are isolated substitutes. No real email is sent.
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
const db = new PGlite();
const run = (sql) => db.exec(sql);
const rows = async (sql) => (await db.query(sql)).rows;
try {
  await run(`create role anon; create role authenticated;
create schema net; create schema vault; create schema cron;
create table public.configuro_inquiries(id uuid primary key,source text,email text not null,full_name text not null,brief text not null,metadata jsonb,
  company text not null default '',website text not null default '',product_name text not null default '',budget text not null default '',timeline text not null default '');
grant insert on public.configuro_inquiries to anon;
create table vault.decrypted_secrets(name text,decrypted_secret text);
create table net._http_response(id bigint,status_code int);
create table net.requests(id bigserial,url text,body jsonb,headers jsonb);
create function net.http_post(url text,headers jsonb,body jsonb,timeout_milliseconds int) returns bigint language sql as
$$insert into net.requests(url,headers,body) values($1,$2,$3) returning id$$;
create function cron.schedule(text,text,text) returns int language sql as $$select 1$$;`);
  const migration = (name) =>
    readFile(
      new URL(`../../supabase/migrations/${name}.sql`, import.meta.url),
      "utf8",
    );
  const second = await migration(
    "20261222120000_contact_and_marketplace_mail",
  );
  await assert.rejects(run(second), /homepage_mail.sql first/);
  await run("rollback");
  await run(
    (await migration("20261222000000_homepage_mail")).replace(
      /^create extension .*$/gm,
      "",
    ),
  );
  await run(second);
  await run(second); // Running it twice must be harmless.
  const add = (source, email) =>
    db.query(
      "insert into public.configuro_inquiries(id,source,email,full_name,brief,metadata) values(gen_random_uuid(),$1,$2,$3,$4,$5)",
      [
        source,
        email,
        "Sample Lead",
        "Quote request for <test>",
        JSON.stringify({ projectType: "Shopify", to: "ignored@example.com" }),
      ],
    );
  const home = () => add("home-form", "test@example.com");
  const dispatch = () => run("select studio_mail.dispatch()");
  await run("set role anon");
  await assert.rejects(run("select * from studio_mail.outbox"));
  await assert.rejects(
    add("home-form", "x@example.org\r\nBCC: test@example.com"),
  );
  await home();
  await add("other", "other@example.com");
  await run("reset role");
  await dispatch();
  assert.equal((await rows("select * from net.requests")).length, 0);
  await run(
    "insert into vault.decrypted_secrets values('configuro_resend_key','test-only')",
  );
  await dispatch();
  await dispatch();
  const [r] = await rows("select * from net.requests");
  assert.deepEqual(r.body.to, ["hello@configuro.studio"]);
  assert.equal(r.body.reply_to, "test@example.com");
  assert.ok(r.body.text.includes("Shopify"));
  assert.equal((await rows("select * from net.requests")).length, 1);
  await run(
    "insert into net._http_response values(1,503);update studio_mail.outbox set next_try=now()",
  );
  await dispatch();
  const retry = await rows("select * from net.requests order by id");
  assert.equal(retry.length, 2);
  assert.equal(
    retry[1].headers["Idempotency-Key"],
    r.headers["Idempotency-Key"],
  );
  await run("insert into net._http_response values(2,200)");
  await dispatch();
  assert.equal(
    (
      await rows(
        "select * from studio_mail.outbox where accepted_at is not null",
      )
    ).length,
    1,
  );
  await home();
  await home();
  await home();
  await assert.rejects(home(), /wait before/);

  // Contact and marketplace leads: never rejected, even without a message.
  await run("delete from studio_mail.outbox; delete from net.requests");
  const lead = (source, email, brief = "") =>
    db.query(
      "insert into public.configuro_inquiries(id,source,email,full_name,brief,company,budget,metadata) values(gen_random_uuid(),$1,$2,'Buyer',$3,'Acme','$5k',$4)",
      [source, email, brief, JSON.stringify({ platforms: ["zoho"], goals: [] })],
    );
  const queued = async () => (await rows("select * from studio_mail.outbox")).length;
  await run("set role anon");
  await lead("contact-wizard", "a@example.com");
  await lead("upwork-landing-page", "b@example.com\r\nBcc: x@example.com", "Portal");
  await lead("pergola-configurator", "c@example.com", "Not included");
  await run("reset role");
  assert.equal(await queued(), 2);
  await dispatch();
  const sent = (await rows("select body from net.requests order by id")).map((x) => x.body);
  const contact = sent.find((b) => b.subject.includes("Contact form"));
  const upwork = sent.find((b) => b.subject.includes("Upwork page"));
  assert.equal(contact.reply_to, "a@example.com");
  assert.match(contact.text, /Company: Acme\nBudget: \$5k\nPlatforms: \["zoho"\]/);
  assert.match(contact.text, /\(No message\)$/);
  assert.equal(upwork.reply_to, undefined);
  assert.deepEqual(upwork.to, ["hello@configuro.studio"]);
  for (let i = 0; i < 6; i += 1) await lead("contact-wizard", "a@example.com");
  assert.equal(await queued(), 5); // Email stops at four per address...
  const saved = await rows(
    "select 1 from public.configuro_inquiries where email='a@example.com'",
  );
  assert.equal(saved.length, 7); // ...and every lead is kept.

  console.log(
    "Mail queue, permissions, recipient, retry, rate limit and provider acknowledgement passed.",
  );
} finally {
  await db.close();
}
