# Plateforme Numérique COSKAS

Implémentation du **MVP** (Minimum Viable Product, cf. cahier des charges §8.2) de la plateforme
numérique du COSKAS (Comité d'Organisation au Service de Khalifa Ababacar Sy).

> Devise : *Foi, Discipline, Discrétion*

## 1. Ce qui est implémenté (MVP §8.2)

| # | Fonctionnalité | Statut |
|---|---|---|
| 1 | Inscription et authentification des membres (email/téléphone + mot de passe, JWT) | ✅ |
| 2 | Formulaire d'adhésion (bulletin d'engagement numérique en 3 étapes) | ✅ |
| 3 | Paiement de la cotisation (Wave, Orange Money, Carte bancaire) | ✅ (mode simulation, voir §4) |
| 4 | Génération automatique de reçu numérique (numéro séquentiel `N° 0000315`) | ✅ |
| 5 | Gestion hiérarchique des sections (Communal → Départemental → Régional → National → International) | ✅ |
| 6 | Tableau de bord basique (par rôle : membre / responsable / administrateur) | ✅ |
| — | Carte de membre numérique avec QR code | ✅ (bonus, prévu en §4.2) |
| — | Modification du profil | ✅ |
| — | Historique des paiements | ✅ |
| — | Création de section par un administrateur | ✅ (simplifiée, voir §2) |

Tous les **critères de réception** listés en §11 du cahier des charges qui concernent le périmètre
MVP ont été vérifiés de bout en bout (inscription → sélection de section → paiement simulé → reçu →
carte de membre → tableaux de bord par rôle → hiérarchie des sections).

## 2. Ce qui n'est PAS encore implémenté

Ces modules font partie du cahier des charges complet mais **pas du périmètre MVP** choisi pour
cette première itération :

- **Workflow de validation multi-niveaux** des demandes de création de section (§4.4) : dans cette
  version, un administrateur habilité (National / Super Admin) crée une section directement,
  sans le circuit départemental → régional → national.
- **Module de gestion des commissions** (§4.5) : le modèle de données prévoit cette extension
  (voir `Commission`, à ajouter dans `src/db/schema.ts`) mais l'interface n'est pas construite.
- **Notifications SMS / Email / Push** (§4.7) : non implémentées (nécessite un compte Twilio/InfoBip
  et un service d'emailing transactionnel).
- **Export PDF / Excel des rapports** (§4.8).
- **Application mobile** React Native (§5.1) : seule la version web responsive est livrée.
- **Mode hors-ligne** (§5.2).

Le modèle de données et l'architecture ont été pensés pour que ces modules s'ajoutent sans
refonte majeure.

## 3. Stack technique

| Composant | Choix | Remarque |
|---|---|---|
| Frontend + Backend | **Next.js 16** (App Router, Server Components) + TypeScript + Tailwind CSS v4 | Un seul projet plutôt que frontend/backend séparés, pour aller plus vite tout en restant 100% dans l'écosystème React recommandé par le cahier des charges |
| Base de données | **PostgreSQL** | Conforme au cahier des charges |
| ORM | **Drizzle ORM** | Prisma (prévu initialement) télécharge ses moteurs binaires depuis `binaries.prisma.sh`, injoignable dans l'environnement où ce projet a été développé. Drizzle est 100% TypeScript, sans binaire natif, et tout aussi robuste avec PostgreSQL |
| Authentification | JWT (bibliothèque `jose`) + cookies httpOnly, mots de passe hashés avec `bcryptjs` | |
| Paiements | Couche d'abstraction `src/lib/payments.ts` | Voir §4 |

## 4. Paiements — mode simulation et passage en production

**Aucune clé API réelle n'était disponible** pour Wave, Orange Money ou une passerelle bancaire
lors du développement. La couche `src/lib/payments.ts` fonctionne donc par défaut en
**mode simulation** : chaque paiement est accepté après un court délai simulé, et génère un vrai
reçu numérique dans la base de données. Cela permet de tester le parcours complet sans compte
marchand.

**Pour brancher les vraies API en production**, il suffit de :

1. Renseigner les variables d'environnement correspondantes dans `.env.local` :
   - `WAVE_API_KEY` (documentation : https://docs.wave.com/business)
   - `ORANGE_MONEY_API_KEY`
   - `STRIPE_SECRET_KEY` (ou PayDunya, selon le prestataire retenu pour les cartes bancaires)
2. Implémenter l'appel réel dans la méthode `charge()` de la classe `*Provider` correspondante
   dans `src/lib/payments.ts` (les emplacements sont marqués `// TODO (production)`).

Dès qu'une clé est présente, le mode simulation se désactive automatiquement pour ce fournisseur.

## 5. Installation et lancement en local

### Prérequis

- Node.js 20+
- PostgreSQL 14+

### Étapes

```bash
# 1. Installer les dépendances
npm install

# 2. Créer la base de données PostgreSQL
createdb coskas
# ou, avec un utilisateur dédié :
# psql -c "CREATE USER coskas WITH PASSWORD 'votre_mot_de_passe';"
# psql -c "CREATE DATABASE coskas OWNER coskas;"

# 3. Configurer les variables d'environnement
cp .env.example .env.local
# puis éditer .env.local : DATABASE_URL, JWT_SECRET (générer avec `openssl rand -hex 32`)

# 4. Créer les tables
npm run db:push

# 5. (Optionnel mais recommandé) Peupler la base avec des données de démonstration
npm run db:seed

# 6. Lancer le serveur de développement
npm run dev
```

L'application est ensuite accessible sur http://localhost:3000.

### Scripts disponibles

| Commande | Description |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run start` | Lance le build de production |
| `npm run db:push` | Applique le schéma Drizzle à la base PostgreSQL |
| `npm run db:seed` | Réinitialise et peuple la base avec des données de démonstration |
| `npm run db:studio` | Interface graphique Drizzle Studio pour explorer la base |

## 6. Comptes de démonstration

Après `npm run db:seed`, ces comptes sont disponibles (mot de passe unique : **`Coskas@2026`**) :

| Rôle | Email | Téléphone |
|---|---|---|
| Super Administrateur | superadmin@coskas.org | +221770000001 |
| Administrateur National | president@coskas.org | +221773896647 |
| Responsable Régional (Thiès) | regional.thies@coskas.org | +221770000003 |
| Responsable Départemental (Tivaouane) | departemental.tivaouane@coskas.org | +221770000004 |
| Responsable de Section (Tivaouane) | section.tivaouane@coskas.org | +221770000005 |
| Responsable International (France) | international.france@coskas.org | +33600000006 |
| Membre | membre.demo@coskas.org | +221770000007 |

Plus de 100 membres supplémentaires sont générés aléatoirement dans les différentes sections
communales pour donner des statistiques de tableau de bord réalistes.

## 7. Structure du projet

```
src/
  app/                     Pages (App Router) et routes API
    api/                   Endpoints REST (auth, sections, adhésion, paiements, dashboard)
    inscription/           Formulaire d'adhésion (3 étapes)
    connexion/              Connexion
    tableau-de-bord/        Dashboard par rôle
    profil/                 Profil membre
    carte-membre/           Carte de membre numérique (QR code)
    adhesion/                Paiement de cotisation + reçu numérique
    sections/                Annuaire hiérarchique des sections
    administration/          Création de section (admin)
  components/               Composants UI réutilisables
  db/
    schema.ts                Modèle de données (Drizzle) — reflète le MCD du cahier des charges
    seed.ts                  Script de peuplement
  lib/
    auth.ts                  Authentification, sessions JWT, rôles
    sections.ts               Logique de hiérarchie des sections
    payments.ts                Abstraction des paiements (simulation / production)
    receipt.ts                  Génération des numéros de reçu et de carte
    dashboard.ts                 Agrégation des statistiques par rôle
```

## 8. Sécurité et conformité

- Mots de passe hashés (bcrypt, 10 rounds), jamais stockés en clair ni renvoyés par l'API.
- Sessions via cookies **httpOnly** + JWT signé (`JWT_SECRET` à définir en production, ne jamais
  commiter ce fichier `.env.local`).
- Chaque route et page vérifie le rôle de l'utilisateur avant d'exposer des données (droits par
  section, cf. matrice des rôles du cahier des charges §6.1).
- Pour la mise en production réelle : activer HTTPS (obligatoire, cf. cahier des charges §5.2),
  et envisager un chiffrement au repos pour les données sensibles (religieuses/personnelles).

## 9. Déploiement

Ce livrable est le **code source complet**, prêt à être déployé sur l'hébergeur de votre choix
(Vercel, AWS, Azure, Atoms Cloud comme suggéré dans le cahier des charges §5.1) : il suffit de
provisionner une base PostgreSQL managée, de renseigner les variables d'environnement, puis de
lancer `npm run build && npm run start` (ou de connecter le dépôt à Vercel directement).

---

*Document rédigé dans le cadre de la digitalisation du COSKAS — Foi, Discipline, Discrétion.*
