import { createHash, randomBytes, timingSafeEqual } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { get, put } from "@vercel/blob";

export type StoredUser = {
  email: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
  emailVerified: boolean;
  verifyToken: string | null;
  verifyTokenExpires: string | null;
};

type UsersFile = {
  users: StoredUser[];
};

const DATA_DIR = path.join(process.cwd(), ".data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const BLOB_PATH = "drop/users.json";
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24; // 24h

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function hashPassword(password: string, salt: string): string {
  return createHash("sha256").update(`${salt}:${password}`).digest("hex");
}

function newVerifyToken(): string {
  return randomBytes(32).toString("hex");
}

function useBlobStore(): boolean {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN ||
      process.env.BLOB_STORE_ID ||
      process.env.VERCEL,
  );
}

function normalizeUsers(data: UsersFile): UsersFile {
  return {
    users: (data.users ?? []).map((u) => ({
      ...u,
      emailVerified: Boolean(u.emailVerified),
      verifyToken: u.verifyToken ?? null,
      verifyTokenExpires: u.verifyTokenExpires ?? null,
    })),
  };
}

async function readUsersFile(): Promise<UsersFile> {
  if (useBlobStore()) {
    try {
      const result = await get(BLOB_PATH, {
        access: "private",
        useCache: false,
      });
      if (result?.statusCode === 200 && result.stream) {
        const text = await new Response(result.stream).text();
        const parsed = JSON.parse(text) as UsersFile;
        if (parsed && Array.isArray(parsed.users)) {
          return normalizeUsers(parsed);
        }
      }
    } catch {
      // First boot or empty store — start with no users.
    }
    return { users: [] };
  }

  try {
    const raw = await fs.readFile(USERS_FILE, "utf8");
    const parsed = JSON.parse(raw) as UsersFile;
    if (!parsed || !Array.isArray(parsed.users)) return { users: [] };
    return normalizeUsers(parsed);
  } catch {
    return { users: [] };
  }
}

async function writeUsersFile(data: UsersFile): Promise<void> {
  const payload = JSON.stringify(data, null, 2);

  if (useBlobStore()) {
    await put(BLOB_PATH, payload, {
      access: "private",
      contentType: "application/json",
      allowOverwrite: true,
      addRandomSuffix: false,
      cacheControlMaxAge: 60,
    });
    return;
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(USERS_FILE, payload, "utf8");
}

export async function findUserByEmail(
  email: string,
): Promise<StoredUser | undefined> {
  const normalized = normalizeEmail(email);
  const data = await readUsersFile();
  return data.users.find((u) => u.email === normalized);
}

export async function createUser(
  email: string,
  password: string,
): Promise<
  | { ok: true; email: string; verifyToken: string }
  | { ok: false; error: string }
> {
  const normalized = normalizeEmail(email);
  if (!normalized || !normalized.includes("@")) {
    return { ok: false, error: "Geçerli bir e-posta girin." };
  }
  if (password.length < 6) {
    return { ok: false, error: "Şifre en az 6 karakter olmalı." };
  }

  const existing = await findUserByEmail(normalized);
  if (existing) {
    if (!existing.emailVerified) {
      const refreshed = await issueVerifyToken(normalized);
      if (!refreshed.ok) return refreshed;
      return {
        ok: true,
        email: normalized,
        verifyToken: refreshed.verifyToken,
      };
    }
    return { ok: false, error: "Bu e-posta ile zaten kayıt var." };
  }

  const salt = randomBytes(16).toString("hex");
  const passwordHash = hashPassword(password, salt);
  const verifyToken = newVerifyToken();
  const data = await readUsersFile();
  data.users.push({
    email: normalized,
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
    emailVerified: false,
    verifyToken,
    verifyTokenExpires: new Date(Date.now() + TOKEN_TTL_MS).toISOString(),
  });
  await writeUsersFile(data);
  return { ok: true, email: normalized, verifyToken };
}

export async function issueVerifyToken(
  email: string,
): Promise<
  | { ok: true; email: string; verifyToken: string }
  | { ok: false; error: string }
> {
  const normalized = normalizeEmail(email);
  const data = await readUsersFile();
  const user = data.users.find((u) => u.email === normalized);
  if (!user) {
    return { ok: false, error: "Hesap bulunamadı." };
  }
  if (user.emailVerified) {
    return { ok: false, error: "E-posta zaten doğrulanmış." };
  }

  const verifyToken = newVerifyToken();
  user.verifyToken = verifyToken;
  user.verifyTokenExpires = new Date(Date.now() + TOKEN_TTL_MS).toISOString();
  await writeUsersFile(data);
  return { ok: true, email: normalized, verifyToken };
}

export async function verifyEmailByToken(
  token: string,
): Promise<{ ok: true; email: string } | { ok: false; error: string }> {
  const raw = token.trim();
  if (!raw) return { ok: false, error: "Doğrulama bağlantısı geçersiz." };

  const data = await readUsersFile();
  const user = data.users.find((u) => u.verifyToken === raw);
  if (!user) {
    return { ok: false, error: "Doğrulama bağlantısı geçersiz veya kullanılmış." };
  }
  if (
    user.verifyTokenExpires &&
    new Date(user.verifyTokenExpires).getTime() < Date.now()
  ) {
    return { ok: false, error: "Doğrulama bağlantısının süresi dolmuş." };
  }

  user.emailVerified = true;
  user.verifyToken = null;
  user.verifyTokenExpires = null;
  await writeUsersFile(data);
  return { ok: true, email: user.email };
}

export async function verifyUserPassword(
  email: string,
  password: string,
): Promise<boolean> {
  const user = await findUserByEmail(email);
  if (!user) return false;
  const next = hashPassword(password, user.salt);
  try {
    return timingSafeEqual(
      Buffer.from(user.passwordHash, "hex"),
      Buffer.from(next, "hex"),
    );
  } catch {
    return false;
  }
}

export async function isEmailVerified(email: string): Promise<boolean> {
  const user = await findUserByEmail(email);
  return Boolean(user?.emailVerified);
}
