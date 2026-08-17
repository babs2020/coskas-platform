import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { members, payments } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentMember } from "@/lib/auth";
import { generateReceiptNumber, generateTransactionReference, generateCardNumber } from "@/lib/receipt";
import { processPayment, COTISATION_ANNUELLE_FCFA } from "@/lib/payments";

const paySchema = z.object({
  modePaiement: z.enum(["Wave", "Orange Money", "Carte bancaire"]),
  identifiantPaiement: z.string().min(4, "Numéro de téléphone ou de carte requis"),
});

export async function POST(req: NextRequest) {
  const currentMember = await getCurrentMember();
  if (!currentMember) {
    return NextResponse.json({ error: "Vous devez être connecté" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = paySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const { modePaiement, identifiantPaiement } = parsed.data;

  const currentYear = new Date().getFullYear();

  // Empêche un double paiement pour la même année
  const alreadyPaid = await db.query.payments.findFirst({
    where: (p, { and, eq: eqOp }) =>
      and(eqOp(p.memberId, currentMember.id), eqOp(p.anneeCotisation, currentYear), eqOp(p.statut, "Valide")),
  });
  if (alreadyPaid) {
    return NextResponse.json({ error: "Cotisation déjà payée pour cette année" }, { status: 409 });
  }

  const result = await processPayment(modePaiement, COTISATION_ANNUELLE_FCFA, identifiantPaiement);

  const numeroRecu = result.success ? await generateReceiptNumber() : "";
  const referenceTransaction = result.providerReference || generateTransactionReference(modePaiement);

  const [payment] = await db
    .insert(payments)
    .values({
      memberId: currentMember.id,
      montant: String(COTISATION_ANNUELLE_FCFA),
      modePaiement,
      referenceTransaction,
      statut: result.success ? "Valide" : "Echoue",
      anneeCotisation: currentYear,
      numeroRecu: numeroRecu || `ECHEC-${Date.now()}`,
    })
    .returning();

  if (result.success) {
    const carteMembreNumero = currentMember.carteMembreNumero || generateCardNumber(currentMember.id);
    await db
      .update(members)
      .set({ statut: "Actif", numeroRecu, carteMembreNumero })
      .where(eq(members.id, currentMember.id));
  }

  return NextResponse.json({
    success: result.success,
    message: result.message,
    payment,
  });
}
