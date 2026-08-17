import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { db } from "@/db";
import { members } from "@/db/schema";
import { eq } from "drizzle-orm";

const SESSION_COOKIE = "coskas_session";
const secretKey = process.env.JWT_SECRET || "dev-secret-change-me";
const encodedKey = new TextEncoder().encode(secretKey);

export type SessionPayload = {
  memberId: number;
  role: string;
  sectionId: number;
};

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(encodedKey);
}

export async function setSessionCookie(payload: SessionPayload) {
  const token = await createSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, encodedKey);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function getCurrentMember() {
  const session = await getSession();
  if (!session) return null;
  const member = await db.query.members.findFirst({
    where: eq(members.id, session.memberId),
    with: { section: true },
  });
  return member ?? null;
}

// Rôles avec droits de supervision hiérarchique (cf. 6.1 Matrice des Rôles)
export const ROLE_LABELS: Record<string, string> = {
  MEMBRE: "Membre",
  RESPONSABLE_SECTION: "Responsable de Section",
  RESPONSABLE_DEPARTEMENTAL: "Responsable Départemental",
  RESPONSABLE_REGIONAL: "Responsable Régional",
  ADMINISTRATEUR_NATIONAL: "Administrateur National",
  RESPONSABLE_INTERNATIONAL: "Responsable International",
  SUPER_ADMINISTRATEUR: "Super Administrateur",
};

export const ADMIN_ROLES = [
  "RESPONSABLE_SECTION",
  "RESPONSABLE_DEPARTEMENTAL",
  "RESPONSABLE_REGIONAL",
  "ADMINISTRATEUR_NATIONAL",
  "RESPONSABLE_INTERNATIONAL",
  "SUPER_ADMINISTRATEUR",
];
