import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import type { Employee, Shift, StoredUser } from "./types";


interface Database {
  users: StoredUser[];
  shifts: Shift[];
}

const DB_PATH = path.join(process.cwd(), "data", "db.json");

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

const pad = (n: number) => String(n).padStart(2, "0");

function seed(): Database {
  const users: StoredUser[] = [
    { id: randomUUID(), name: "Олена Адміністраторка", email: "admin@company.ua", position: "HR-менеджер", role: "admin", color: "#722ed1", passwordHash: hashPassword("admin123") },
    { id: randomUUID(), name: "Іван Петренко", email: "ivan@company.ua", position: "Frontend-розробник", role: "employee", color: "#1677ff", passwordHash: hashPassword("employee123") },
    { id: randomUUID(), name: "Марія Коваль", email: "maria@company.ua", position: "Дизайнерка", role: "employee", color: "#eb2f96", passwordHash: hashPassword("employee123") },
    { id: randomUUID(), name: "Андрій Шевчук", email: "andrii@company.ua", position: "Backend-розробник", role: "employee", color: "#fa8c16", passwordHash: hashPassword("employee123") },
    { id: randomUUID(), name: "Софія Бондар", email: "sofia@company.ua", position: "QA-інженерка", role: "employee", color: "#13c2c2", passwordHash: hashPassword("employee123") },
  ];

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const shifts: Shift[] = [];

  users
    .filter((u) => u.role === "employee")
    .forEach((user, index) => {
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const weekday = date.getDay();
        const iso = `${year}-${pad(month + 1)}-${pad(day)}`;
        if (index === 1 && day >= 15 && day <= 21) {
          shifts.push({ id: randomUUID(), userId: user.id, date: iso, type: "vacation", hours: 0 });
        } else if (weekday === 0 || weekday === 6) {
          shifts.push({ id: randomUUID(), userId: user.id, date: iso, type: "dayoff", hours: 0 });
        } else {
          shifts.push({ id: randomUUID(), userId: user.id, date: iso, type: "work", start: "09:00", end: "18:00", hours: 8 });
        }
      }
    });

  return { users, shifts };
}

let cache: Database | null = null;
let writeQueue: Promise<void> = Promise.resolve();

async function load(): Promise<Database> {
  if (cache) return cache;
  try {
    cache = JSON.parse(await fs.readFile(DB_PATH, "utf8")) as Database;
  } catch {
    cache = seed();
    await persist(cache);
  }
  return cache;
}

function persist(db: Database) {
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf8");
  });
  return writeQueue;
}

export async function readDb(): Promise<Readonly<Database>> {
  return load();
}

export async function updateDb<T>(mutate: (db: Database) => T): Promise<T> {
  const db = await load();
  const result = mutate(db);
  await persist(db);
  return result;
}

export function toPublicUser(user: StoredUser): Employee {
  const { id, name, email, position, role, color } = user;
  return { id, name, email, position, role, color };
}
