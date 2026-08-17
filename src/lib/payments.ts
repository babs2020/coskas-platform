/**
 * Couche d'abstraction des paiements (Wave, Orange Money, Carte bancaire).
 *
 * IMPORTANT : cette implémentation fonctionne en MODE SIMULATION tant que
 * les variables d'environnement des vrais fournisseurs ne sont pas définies.
 * Elle a été conçue pour que le passage en production se fasse sans changer
 * le reste de l'application : il suffit d'implémenter les méthodes des
 * classes *Provider ci-dessous avec les vrais appels API (Wave API,
 * Orange Money API, Stripe/PayDunya) et de renseigner les clés dans .env.local.
 *
 * Voir README.md section "Paiements" pour le détail du branchement réel.
 */

export type PaymentMode = "Wave" | "Orange Money" | "Carte bancaire";

export interface PaymentResult {
  success: boolean;
  providerReference: string;
  message: string;
}

interface PaymentProvider {
  charge(amount: number, phoneOrCard: string): Promise<PaymentResult>;
}

function isSimulationMode() {
  // Passe automatiquement en mode réel si les clés sont présentes.
  return (
    !process.env.WAVE_API_KEY &&
    !process.env.ORANGE_MONEY_API_KEY &&
    !process.env.STRIPE_SECRET_KEY
  );
}

class WaveProvider implements PaymentProvider {
  async charge(amount: number, phone: string): Promise<PaymentResult> {
    if (!process.env.WAVE_API_KEY) {
      return simulateCharge("Wave", amount);
    }
    // TODO (production) : appeler l'API Wave Checkout ici avec WAVE_API_KEY
    // https://docs.wave.com/business
    throw new Error("Intégration Wave réelle non implémentée");
  }
}

class OrangeMoneyProvider implements PaymentProvider {
  async charge(amount: number, phone: string): Promise<PaymentResult> {
    if (!process.env.ORANGE_MONEY_API_KEY) {
      return simulateCharge("Orange Money", amount);
    }
    // TODO (production) : appeler l'API Orange Money Web Payment ici
    throw new Error("Intégration Orange Money réelle non implémentée");
  }
}

class CarteBancaireProvider implements PaymentProvider {
  async charge(amount: number, cardToken: string): Promise<PaymentResult> {
    if (!process.env.STRIPE_SECRET_KEY) {
      return simulateCharge("Carte bancaire", amount);
    }
    // TODO (production) : appeler Stripe/PayDunya ici avec STRIPE_SECRET_KEY
    throw new Error("Intégration carte bancaire réelle non implémentée");
  }
}

async function simulateCharge(mode: PaymentMode, amount: number): Promise<PaymentResult> {
  // Simule une latence réseau réaliste
  await new Promise((r) => setTimeout(r, 900));
  const ref = `SIM-${mode.replace(/\s/g, "").toUpperCase()}-${Date.now()}`;
  return {
    success: true,
    providerReference: ref,
    message: `[MODE SIMULATION] Paiement de ${amount} FCFA via ${mode} confirmé.`,
  };
}

const providers: Record<PaymentMode, PaymentProvider> = {
  Wave: new WaveProvider(),
  "Orange Money": new OrangeMoneyProvider(),
  "Carte bancaire": new CarteBancaireProvider(),
};

export async function processPayment(
  mode: PaymentMode,
  amount: number,
  identifier: string
): Promise<PaymentResult> {
  const provider = providers[mode];
  if (!provider) {
    return { success: false, providerReference: "", message: "Mode de paiement invalide" };
  }
  try {
    return await provider.charge(amount, identifier);
  } catch (err) {
    return {
      success: false,
      providerReference: "",
      message: err instanceof Error ? err.message : "Erreur de paiement",
    };
  }
}

export const COTISATION_ANNUELLE_FCFA = 10000;
export const SIMULATION_MODE = isSimulationMode();
