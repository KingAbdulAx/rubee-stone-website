#!/usr/bin/env node
/**
 * Manage admin accounts for the registrations dashboard.
 *
 *   node scripts/admin.mjs create <email> "<name>" [admin|viewer]
 *   node scripts/admin.mjs reset-password <email>
 *   node scripts/admin.mjs role <email> <admin|viewer>
 *   node scripts/admin.mjs disable <email>
 *   node scripts/admin.mjs enable <email>
 *   node scripts/admin.mjs list
 *
 * Passwords are typed at a hidden prompt, or read from ADMIN_PASSWORD when set
 * (for scripted setup). Uses the same DATABASE_PATH as the site.
 * Hashing must match src/lib/admin/password.ts.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";

const N = 2 ** 15;
const R = 8;
const P = 1;
const KEYLEN = 64;
const MIN_PASSWORD = 12;

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(password, salt, KEYLEN, { N, r: R, p: P, maxmem: 64 * 1024 * 1024 });
  return `scrypt$${N}$${R}$${P}$${salt.toString("base64")}$${key.toString("base64")}`;
}

function openDb() {
  const file = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "rubee-stone.sqlite");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const sqlite = new Database(file);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("busy_timeout = 5000");
  migrate(drizzle(sqlite), { migrationsFolder: path.join(process.cwd(), "drizzle") });
  return sqlite;
}

function askHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (s) => {
      if (s.startsWith(question)) rl.output.write(question);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
  });
}

async function getPassword() {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  if (!process.stdin.isTTY) fail("No terminal for a password prompt. Set ADMIN_PASSWORD or run with -it.");
  const first = await askHidden("Password: ");
  const second = await askHidden("Repeat password: ");
  if (first !== second) fail("The passwords don't match.");
  return first;
}

function checkPassword(pw) {
  if (pw.length < MIN_PASSWORD) fail(`Use at least ${MIN_PASSWORD} characters.`);
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

function audit(db, action, email, detail = null) {
  db.prepare("insert into audit_log (registration_id, actor, action, detail, created_at) values (null, ?, ?, ?, ?)").run(
    "cli",
    action,
    detail ? `${email} ${detail}` : email,
    Date.now(),
  );
}

function findUser(db, email) {
  const user = db.prepare("select * from admin_users where email = ?").get(email);
  if (!user) fail(`No admin account for ${email}.`);
  return user;
}

const [command, rawEmail, ...rest] = process.argv.slice(2);
const email = rawEmail?.trim().toLowerCase();
const db = openDb();

switch (command) {
  case "create": {
    const [name, role = "admin"] = rest;
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !name) {
      fail('Usage: create <email> "<name>" [admin|viewer]');
    }
    if (!["admin", "viewer"].includes(role)) fail("Role must be admin or viewer.");
    if (db.prepare("select 1 from admin_users where email = ?").get(email)) fail(`${email} already has an account.`);
    const pw = await getPassword();
    checkPassword(pw);
    db.prepare(
      "insert into admin_users (email, name, password_hash, role, active, created_at) values (?, ?, ?, ?, 1, ?)",
    ).run(email, name, hashPassword(pw), role, Date.now());
    audit(db, "admin_created", email, `role=${role}`);
    console.log(`Created ${role} account for ${email}.`);
    break;
  }
  case "reset-password": {
    if (!email) fail("Usage: reset-password <email>");
    const user = findUser(db, email);
    const pw = await getPassword();
    checkPassword(pw);
    db.prepare("update admin_users set password_hash = ? where id = ?").run(hashPassword(pw), user.id);
    db.prepare("delete from admin_sessions where user_id = ?").run(user.id);
    audit(db, "admin_password_reset", email);
    console.log(`Password reset for ${email}. Their existing sessions were signed out.`);
    break;
  }
  case "role": {
    const [role] = rest;
    if (!email || !["admin", "viewer"].includes(role)) fail("Usage: role <email> <admin|viewer>");
    const user = findUser(db, email);
    db.prepare("update admin_users set role = ? where id = ?").run(role, user.id);
    audit(db, "admin_role_changed", email, `role=${role}`);
    console.log(`${email} is now ${role}.`);
    break;
  }
  case "disable":
  case "enable": {
    if (!email) fail(`Usage: ${command} <email>`);
    const user = findUser(db, email);
    db.prepare("update admin_users set active = ? where id = ?").run(command === "enable" ? 1 : 0, user.id);
    if (command === "disable") db.prepare("delete from admin_sessions where user_id = ?").run(user.id);
    audit(db, `admin_${command}d`, email);
    console.log(`${email} ${command}d.`);
    break;
  }
  case "list": {
    const users = db.prepare("select email, name, role, active, last_login_at from admin_users order by email").all();
    if (!users.length) console.log("No admin accounts yet.");
    for (const u of users) {
      const last = u.last_login_at ? new Date(u.last_login_at).toISOString().slice(0, 16).replace("T", " ") + " UTC" : "never";
      console.log(`${u.active ? " " : "x"} ${u.email.padEnd(36)} ${u.role.padEnd(7)} ${u.name}  (last sign-in: ${last})`);
    }
    break;
  }
  default:
    console.log(fs.readFileSync(new URL(import.meta.url)).toString().split("\n").slice(2, 15).join("\n").replace(/^ \* ?/gm, ""));
    process.exit(command ? 1 : 0);
}
