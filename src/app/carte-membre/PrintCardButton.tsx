"use client";

import { GoldButton } from "@/components/ui";

export default function PrintCardButton() {
  return <GoldButton onClick={() => window.print()}>Imprimer / Télécharger</GoldButton>;
}
