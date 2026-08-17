import {
  pgTable,
  serial,
  text,
  varchar,
  timestamp,
  date,
  integer,
  numeric,
  pgEnum,
  boolean,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ---------- ENUMS ----------

export const roleEnum = pgEnum("role", [
  "MEMBRE",
  "RESPONSABLE_SECTION",
  "RESPONSABLE_DEPARTEMENTAL",
  "RESPONSABLE_REGIONAL",
  "ADMINISTRATEUR_NATIONAL",
  "RESPONSABLE_INTERNATIONAL",
  "SUPER_ADMINISTRATEUR",
]);

export const sexeEnum = pgEnum("sexe", ["M", "F"]);

export const statutMembreEnum = pgEnum("statut_membre", ["Actif", "Inactif"]);

export const niveauSectionEnum = pgEnum("niveau_section", [
  "Communal",
  "Departemental",
  "Regional",
  "National",
  "International",
]);

export const statutSectionEnum = pgEnum("statut_section", [
  "Active",
  "En attente",
  "Suspendue",
]);

export const modePaiementEnum = pgEnum("mode_paiement", [
  "Wave",
  "Orange Money",
  "Carte bancaire",
]);

export const statutPaiementEnum = pgEnum("statut_paiement", [
  "En attente",
  "Valide",
  "Echoue",
]);

// ---------- TABLES ----------

export const sections = pgTable("sections", {
  id: serial("id").primaryKey(),
  nom: varchar("nom", { length: 255 }).notNull(),
  niveau: niveauSectionEnum("niveau").notNull(),
  region: varchar("region", { length: 255 }),
  departement: varchar("departement", { length: 255 }),
  communeVille: varchar("commune_ville", { length: 255 }),
  pays: varchar("pays", { length: 255 }),
  sectionParenteId: integer("section_parente_id"),
  dateCreation: date("date_creation").notNull().defaultNow(),
  statut: statutSectionEnum("statut").notNull().default("Active"),
  responsableId: integer("responsable_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const sectionsRelations = relations(sections, ({ one, many }) => ({
  sectionParente: one(sections, {
    fields: [sections.sectionParenteId],
    references: [sections.id],
    relationName: "hierarchie",
  }),
  sousSections: many(sections, { relationName: "hierarchie" }),
  membres: many(members),
}));

export const members = pgTable("members", {
  id: serial("id").primaryKey(),
  prenom: varchar("prenom", { length: 255 }).notNull(),
  nom: varchar("nom", { length: 255 }).notNull(),
  dateNaissance: date("date_naissance").notNull(),
  lieuNaissance: varchar("lieu_naissance", { length: 255 }).notNull(),
  sexe: sexeEnum("sexe").notNull(),
  profession: varchar("profession", { length: 255 }),
  adresse: varchar("adresse", { length: 500 }).notNull(),
  telephone: varchar("telephone", { length: 50 }).notNull(),
  email: varchar("email", { length: 255 }).unique(),
  photoUrl: text("photo_url"),
  fonctionDansSection: varchar("fonction_dans_section", { length: 255 }),
  dateAdhesion: date("date_adhesion").notNull().defaultNow(),
  statut: statutMembreEnum("statut").notNull().default("Actif"),
  numeroRecu: varchar("numero_recu", { length: 50 }),
  sectionId: integer("section_id").notNull(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: roleEnum("role").notNull().default("MEMBRE"),
  carteMembreNumero: varchar("carte_membre_numero", { length: 50 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const membersRelations = relations(members, ({ one, many }) => ({
  section: one(sections, {
    fields: [members.sectionId],
    references: [sections.id],
  }),
  paiements: many(payments),
}));

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  memberId: integer("member_id").notNull(),
  montant: numeric("montant", { precision: 10, scale: 2 }).notNull(),
  modePaiement: modePaiementEnum("mode_paiement").notNull(),
  datePaiement: timestamp("date_paiement").notNull().defaultNow(),
  referenceTransaction: varchar("reference_transaction", { length: 255 }).notNull(),
  statut: statutPaiementEnum("statut").notNull().default("En attente"),
  anneeCotisation: integer("annee_cotisation").notNull(),
  numeroRecu: varchar("numero_recu", { length: 50 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const paymentsRelations = relations(payments, ({ one }) => ({
  member: one(members, {
    fields: [payments.memberId],
    references: [members.id],
  }),
}));

// Compteur global pour la numérotation séquentielle des reçus (ex: N° 0000315)
export const receiptCounter = pgTable("receipt_counter", {
  id: serial("id").primaryKey(),
  lastNumber: integer("last_number").notNull().default(0),
});
