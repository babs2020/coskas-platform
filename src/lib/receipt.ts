import { db } from "@/db";
import { receiptCounter } from "@/db/schema";
import { sql } from "drizzle-orm";

/**
 * Génère un numéro de reçu séquentiel unique, format "N° 0000315"
 * (cf. cahier des charges 6.2 étape 7).
 */
export async function generateReceiptNumber(): Promise<string> {
  // S'assure qu'une ligne de compteur existe
  const existing = await db.select().from(receiptCounter).limit(1);
  let row = existing[0];
  if (!row) {
    const inserted = await db
      .insert(receiptCounter)
      .values({ lastNumber: 0 })
      .returning();
    row = inserted[0];
  }

  const updated = await db
    .update(receiptCounter)
    .set({ lastNumber: sql`${receiptCounter.lastNumber} + 1` })
    .where(sql`${receiptCounter.id} = ${row.id}`)
    .returning();

  const nextNumber = updated[0].lastNumber;
  return `N° ${String(nextNumber).padStart(7, "0")}`;
}

export function generateTransactionReference(mode: string): string {
  const prefix = mode === "Wave" ? "WAVE" : mode === "Orange Money" ? "OM" : "CB";
  const rand = Math.random().toString(36).substring(2, 10).toUpperCase();
  return `${prefix}-${Date.now().toString().slice(-8)}-${rand}`;
}

export function generateCardNumber(memberId: number): string {
  const year = new Date().getFullYear();
  return `COSKAS-${year}-${String(memberId).padStart(6, "0")}`;
}
