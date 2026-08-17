import "dotenv/config";
import { db } from "./index";
import { sections, members, payments, receiptCounter } from "./schema";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";

const DEMO_PASSWORD = "Coskas@2026";

async function main() {
  console.log("Nettoyage des tables…");
  await db.execute(sql`TRUNCATE TABLE payments, members, sections, receipt_counter RESTART IDENTITY CASCADE`);

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  console.log("Création de la structure hiérarchique des sections…");

  const [national] = await db
    .insert(sections)
    .values({
      nom: "Bureau National COSKAS",
      niveau: "National",
      pays: "Sénégal",
      statut: "Active",
      dateCreation: "2010-01-01",
    })
    .returning();

  // ---------- International ----------
  const internationalPays = ["France", "Italie", "Espagne", "USA"];
  const internationalSections: (typeof sections.$inferSelect)[] = [];
  for (const pays of internationalPays) {
    const [s] = await db
      .insert(sections)
      .values({
        nom: `Section COSKAS ${pays}`,
        niveau: "International",
        pays,
        sectionParenteId: national.id,
        statut: "Active",
        dateCreation: "2015-01-01",
      })
      .returning();
    internationalSections.push(s);
  }

  // ---------- Régions / Départements / Communes ----------
  const geography: Record<string, Record<string, string[]>> = {
    Thiès: {
      Tivaouane: ["Tivaouane", "Mérina Dakhar", "Pambal"],
      Thiès: ["Thiès", "Fandène"],
      Mbour: ["Mbour", "Saly Portudal"],
    },
    Dakar: {
      Dakar: ["Plateau", "Médina", "Grand Dakar"],
      Pikine: ["Pikine", "Guinaw Rail"],
      Guédiawaye: ["Guédiawaye", "Golf Sud"],
    },
    Diourbel: {
      Diourbel: ["Diourbel", "Ndoulo"],
      Mbacké: ["Mbacké", "Touba"],
      Bambey: ["Bambey", "Lambaye"],
    },
    "Saint-Louis": {
      "Saint-Louis": ["Saint-Louis", "Sor"],
      Dagana: ["Dagana", "Richard-Toll"],
      Podor: ["Podor", "Ndioum"],
    },
  };

  const communalSections: (typeof sections.$inferSelect)[] = [];

  for (const [region, departements] of Object.entries(geography)) {
    const [regionSection] = await db
      .insert(sections)
      .values({
        nom: `Coordination Régionale de ${region}`,
        niveau: "Regional",
        region,
        sectionParenteId: national.id,
        statut: "Active",
        dateCreation: "2012-01-01",
      })
      .returning();

    for (const [departement, communes] of Object.entries(departements)) {
      const [deptSection] = await db
        .insert(sections)
        .values({
          nom: `Coordination Départementale de ${departement}`,
          niveau: "Departemental",
          region,
          departement,
          sectionParenteId: regionSection.id,
          statut: "Active",
          dateCreation: "2012-06-01",
        })
        .returning();

      for (const commune of communes) {
        const [communeSection] = await db
          .insert(sections)
          .values({
            nom: `Section Communale de ${commune}`,
            niveau: "Communal",
            region,
            departement,
            communeVille: commune,
            sectionParenteId: deptSection.id,
            statut: "Active",
            dateCreation: "2013-01-01",
          })
          .returning();
        communalSections.push(communeSection);
      }
    }
  }

  console.log(`${communalSections.length} sections communales créées.`);

  // ---------- Compteur de reçus ----------
  await db.insert(receiptCounter).values({ lastNumber: 0 });

  async function nextReceipt(): Promise<string> {
    const [row] = await db.select().from(receiptCounter).limit(1);
    const updated = await db
      .update(receiptCounter)
      .set({ lastNumber: sql`${receiptCounter.lastNumber} + 1` })
      .where(sql`${receiptCounter.id} = ${row.id}`)
      .returning();
    return `N° ${String(updated[0].lastNumber).padStart(7, "0")}`;
  }

  const currentYear = new Date().getFullYear();

  // ---------- Comptes de démonstration (un par rôle) ----------
  const tivaouaneCommune = communalSections.find((s) => s.communeVille === "Tivaouane")!;
  const thiesRegionSection = await db.query.sections.findFirst({
    where: (s, { eq, and }) => and(eq(s.niveau, "Regional"), eq(s.region, "Thiès")),
  });
  const tivaouaneDept = await db.query.sections.findFirst({
    where: (s, { eq, and }) => and(eq(s.niveau, "Departemental"), eq(s.departement, "Tivaouane")),
  });

  type Demo = {
    prenom: string;
    nom: string;
    telephone: string;
    email: string;
    role: (typeof members.$inferInsert)["role"];
    sectionId: number;
    fonction: string;
  };

  const demoAccounts: Demo[] = [
    {
      prenom: "Serigne",
      nom: "Super Admin",
      telephone: "+221770000001",
      email: "superadmin@coskas.org",
      role: "SUPER_ADMINISTRATEUR",
      sectionId: national.id,
      fonction: "Administrateur système",
    },
    {
      prenom: "Mame Ousmane",
      nom: "SAMB",
      telephone: "+221773896647",
      email: "president@coskas.org",
      role: "ADMINISTRATEUR_NATIONAL",
      sectionId: national.id,
      fonction: "Président National",
    },
    {
      prenom: "Aminata",
      nom: "Diop",
      telephone: "+221770000003",
      email: "regional.thies@coskas.org",
      role: "RESPONSABLE_REGIONAL",
      sectionId: thiesRegionSection!.id,
      fonction: "Responsable Régional Thiès",
    },
    {
      prenom: "Moustapha",
      nom: "Fall",
      telephone: "+221770000004",
      email: "departemental.tivaouane@coskas.org",
      role: "RESPONSABLE_DEPARTEMENTAL",
      sectionId: tivaouaneDept!.id,
      fonction: "Responsable Départemental Tivaouane",
    },
    {
      prenom: "Fatou",
      nom: "Ndiaye",
      telephone: "+221770000005",
      email: "section.tivaouane@coskas.org",
      role: "RESPONSABLE_SECTION",
      sectionId: tivaouaneCommune.id,
      fonction: "Responsable de Section Tivaouane",
    },
    {
      prenom: "Ibrahima",
      nom: "Sy",
      telephone: "+33600000006",
      email: "international.france@coskas.org",
      role: "RESPONSABLE_INTERNATIONAL",
      sectionId: internationalSections.find((s) => s.pays === "France")!.id,
      fonction: "Responsable International France",
    },
    {
      prenom: "Abdou",
      nom: "Kane",
      telephone: "+221770000007",
      email: "membre.demo@coskas.org",
      role: "MEMBRE",
      sectionId: tivaouaneCommune.id,
      fonction: "Membre",
    },
  ];

  for (const acc of demoAccounts) {
    const numeroRecu = await nextReceipt();
    const [m] = await db
      .insert(members)
      .values({
        prenom: acc.prenom,
        nom: acc.nom,
        dateNaissance: "1985-05-15",
        lieuNaissance: "Tivaouane",
        sexe: "M",
        profession: "Talibé",
        adresse: "Tivaouane, Sénégal",
        telephone: acc.telephone,
        email: acc.email,
        fonctionDansSection: acc.fonction,
        sectionId: acc.sectionId,
        passwordHash,
        role: acc.role,
        statut: "Actif",
        numeroRecu,
        carteMembreNumero: `COSKAS-${currentYear}-${String(1).padStart(6, "0")}`,
      })
      .returning();

    await db.insert(payments).values({
      memberId: m.id,
      montant: "10000",
      modePaiement: "Wave",
      referenceTransaction: `SEED-${m.id}-${currentYear}`,
      statut: "Valide",
      anneeCotisation: currentYear,
      numeroRecu,
    });
  }

  // ---------- Membres additionnels aléatoires pour peupler les statistiques ----------
  const prenoms = ["Modou", "Ousmane", "Awa", "Khady", "El Hadji", "Rokhaya", "Cheikh", "Astou", "Babacar", "Ndeye", "Ismaila", "Sokhna", "Malick", "Aissatou", "Serigne", "Fatoumata"];
  const noms = ["Diagne", "Ba", "Sarr", "Diallo", "Gueye", "Faye", "Thiam", "Wade", "Sow", "Diouf", "Mbaye", "Ndoye"];

  let count = 1;
  for (const commune of communalSections) {
    const nbMembres = 2 + Math.floor(Math.random() * 5); // 2 à 6 membres par section
    for (let i = 0; i < nbMembres; i++) {
      const prenom = prenoms[Math.floor(Math.random() * prenoms.length)];
      const nom = noms[Math.floor(Math.random() * noms.length)];
      const telephone = `+22177${String(1000000 + count).slice(-7)}`;
      const numeroRecu = await nextReceipt();
      const statut = Math.random() > 0.15 ? "Actif" : "Inactif";

      const [m] = await db
        .insert(members)
        .values({
          prenom,
          nom,
          dateNaissance: `19${70 + Math.floor(Math.random() * 35)}-0${1 + Math.floor(Math.random() * 8)}-1${Math.floor(Math.random() * 9)}`,
          lieuNaissance: commune.communeVille ?? commune.nom,
          sexe: Math.random() > 0.5 ? "M" : "F",
          adresse: `${commune.communeVille ?? commune.nom}, ${commune.departement ?? ""}`,
          telephone,
          fonctionDansSection: null,
          sectionId: commune.id,
          passwordHash,
          role: "MEMBRE",
          statut,
          numeroRecu: statut === "Actif" ? numeroRecu : null,
          carteMembreNumero: statut === "Actif" ? `COSKAS-${currentYear}-${String(count + 1).padStart(6, "0")}` : null,
        })
        .returning();

      if (statut === "Actif") {
        await db.insert(payments).values({
          memberId: m.id,
          montant: "10000",
          modePaiement: ["Wave", "Orange Money", "Carte bancaire"][Math.floor(Math.random() * 3)] as any,
          referenceTransaction: `SEED-${m.id}-${currentYear}`,
          statut: "Valide",
          anneeCotisation: currentYear,
          numeroRecu: numeroRecu,
        });
      }
      count++;
    }
  }

  console.log(`${count - 1} membres supplémentaires créés.`);
  console.log("\n✅ Seed terminé.");
  console.log(`\nMot de passe pour tous les comptes de démonstration : ${DEMO_PASSWORD}\n`);
  console.table(demoAccounts.map((a) => ({ rôle: a.role, email: a.email, téléphone: a.telephone })));

  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
