"use client";

import { GoldButton } from "@/components/ui";

export default function PrintButton() {
  return <GoldButton onClick={() => window.print()}>Imprimer / Télécharger en PDF</GoldButton>;
}
