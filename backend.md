# Teranga Spot — Backend (partie restaurateur)

Ce document liste **tout ce que le backend doit couvrir** pour la partie restaurateur
(dashboard). On avance **étape par étape** — chaque section a une case à cocher.

> Contexte : app **Next.js 16 (App Router)**, front déjà construit avec des données
> mock. L'objectif est de brancher un vrai backend derrière le dashboard restaurant.

---

## Stack recommandée
- **DB + Auth + Storage tout-en-un** : **Supabase** (Postgres + Auth + Storage + RLS) — le plus rapide pour un MVP
- Alternative : **Postgres + Prisma/Drizzle** + **Auth.js** + **Cloudinary/UploadThing**
- API : **Server Actions** ou **Route Handlers** (`app/api/…/route.ts`)
- Validation des entrées : **Zod**

---

## Ordre d'implémentation
1. [x] DB + Auth (connexion restaurateur réelle) — **Firebase**
2. [~] Profil restaurant (éditer la fiche) — **dashboard fait ; lecture publique à venir**
3. [x] Menu (catégories + plats) + page publique `/[slug]/menu` — **Firestore**
4. [x] Horaires — **Firestore (sur le doc restaurant)**
5. [x] Événements & annonces — **Firestore** (masqué du dashboard, voir « Périmètre MVP »)
6. [ ] **Lecture publique depuis Firestore** ← prochaine étape, le vrai blocage
7. [ ] Photos (stockage de fichiers)
8. [ ] QR code du menu
9. [ ] Compteur de vues

> ~~Avis~~ — **hors périmètre MVP**, voir « Périmètre MVP » ci-dessous.

---

## Périmètre MVP — ce qui a été retiré (juillet 2026)

Raison commune : **tout ce qui suppose une audience qu'on n'a pas encore.**
La valeur du MVP tient en trois choses : une carte à jour, des horaires justes,
un QR code sur la table.

**Supprimé du code**
- **Comptes visiteurs** — un visiteur n'a aucune raison de créer un compte pour
  consulter un menu. Entraîne dans sa chute : les avis, les favoris (`/saved`),
  l'onglet « Visiteur » de `/auth`, Google OAuth, le rôle `visitor`.
- **Avis & notes** — problème de démarrage à froid (il faut du volume, des comptes,
  de la modération) et terrain déjà occupé par Google Maps. Une section vide fait
  plus de mal que pas de section. `ReviewList` est conservé mais débranché.
- **Distance & géolocalisation** — la distance affichée était en fait calculée
  depuis `DAKAR_CENTER`, pas depuis l'utilisateur : un chiffre faux. Et la demande
  de permission au chargement de l'accueil coûtait de la confiance pour rien.
  Remplacé par le filtre **quartier** déjà présent dans `TopNav`.
- **Hôtels & activités** — vestiges de la V0 (`RoomType`, `ActivitySchedule`, `CategoryTile`).

**Masqué, code conservé**
- **Événements** (`/dashboard/events`) — tant que l'affichage public n'existe pas,
  le restaurateur écrirait dans le vide. Entrée retirée de la nav du dashboard.
- **Photos de plats** — une carte a 30 plats ; exiger 30 photos garantit l'abandon.
  Photo de couverture + quelques photos du lieu suffisent.

**Volontairement non construit**
- Interface d'administration / modération : on garde le champ `approved`, qu'on
  passe à la main dans la console Firebase. Les 20 premiers restaurants sont
  démarchés en personne.
- Recherche plein texte (Algolia/Typesense) : Firestore n'en fait pas. À cette
  échelle, on charge les restaurants publiés et on filtre en JS côté client.

---

## 1. Authentification & compte restaurateur
Page concernée : `/auth`

**Modèle `User` (owner)**
- `id`, `email` (unique), `passwordHash`, `role` (`visitor` | `restaurant` | `admin`), `createdAt`
- Relation : un owner → un (ou plusieurs) restaurants

**À faire**
- [x] Inscription restaurant (email + mot de passe + création du restaurant en même temps — formulaire 2 étapes)
- [x] Connexion / déconnexion (géré par Firebase Auth)
- [x] Hash du mot de passe (géré par Firebase Auth)
- [ ] « Mot de passe oublié » (`sendPasswordResetEmail`, une ligne) — le bouton existe mais ne fait rien
- [x] ~~Google OAuth~~ — retiré avec les comptes visiteurs
- [ ] **Autorisation** : un restaurateur ne modifie QUE son propre restaurant (Security Rules)

**Endpoints**
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET  /api/auth/me`

---

## 2. Profil du restaurant (la fiche)
Pages : formulaire d'inscription + page « Infos générales » (à créer dans le dashboard)

**Modèle `Restaurant`**
- `id`, `ownerId`, `slug` (unique, pour l'URL), `name`, `description`
- `area`, `address`, `coordinates {lat,lng}`, `city`/`zone` (pour le filtre Sénégal)
- `phones[]` (jusqu'à 3), `whatsapp`, `email`, `website`
- `socials { instagram, facebook, snapchat, tiktok }`
- `priceLevel`, `avgMealPrice`, `tags[]` (Services & caractéristiques)
- `status` (`draft` | `published`), `approved` (validé par Teranga Spot), `createdAt`, `updatedAt`

**À faire**
- [x] Édition de la fiche par le restaurateur (`/dashboard/profile` + `RestaurantProvider`/`useRestaurant`)
- [x] Génération du `slug` unique (à l'inscription)
- [x] Toggle publié / brouillon
- [ ] Lecture publique depuis Firestore (la page `/restaurants/[slug]` lit encore le mock)
- [ ] Validation serveur / coordonnées (map picker)

**Endpoints**
- `GET   /api/restaurants/:slug` (public)
- `PATCH /api/restaurants/:id` (owner)
- `GET   /api/me/restaurant`

---

## 3. Menu — catégories & plats
Page : `/dashboard/menu` + page publique `/[slug]/menu`

**Modèle `MenuCategory`**
- `id`, `restaurantId`, `name`, `emoji`, `order` (tri)

**Modèle `MenuItem`**
- `id`, `categoryId`, `restaurantId`, `name`, `description`, `price`, `photoUrl`
- `available` (bool), `special` (spécialité du jour), `tags[]`, `order`

**À faire**
- [ ] CRUD catégories (ajouter / renommer / supprimer / réordonner)
- [ ] CRUD plats (ajouter / modifier / supprimer)
- [ ] Toggle **disponibilité** (endpoint léger)
- [ ] Toggle **spécialité du jour**
- [ ] Déplacer un plat vers une autre catégorie
- [ ] Upload photo du plat (→ voir §5)

**Endpoints**
- `GET    /api/restaurants/:id/menu` (public — tout le menu)
- `POST/PATCH/DELETE /api/categories/...`
- `POST/PATCH/DELETE /api/items/...`
- `PATCH  /api/items/:id/availability`
- `PATCH  /api/items/:id/special`

---

## 4. Horaires
Page : `/dashboard/hours`

**Modèle `OpeningHours`** (par restaurant)
- 7 jours : `{ day, open, close, closed, breakEnabled, breakFrom, breakTo }`

**Modèle `SpecialHours`** (exceptionnels)
- `id`, `restaurantId`, `date`, `label`, `closed`, `from`, `to`

**À faire**
- [x] Sauvegarder les horaires hebdo (`hours` map sur le doc restaurant)
- [x] CRUD des jours exceptionnels (`specialHours` array sur le doc restaurant)
- [x] Calcul « ouvert/fermé maintenant » (`lib/hours.ts` → `getHoursStatusFr`, gère pause + jours exceptionnels) affiché sur `/[slug]/menu`

> Stockés directement sur le document `restaurants/{id}` (map + array) — un seul read suffit.

**Endpoints**
- `GET/PUT     /api/restaurants/:id/hours`
- `POST/DELETE /api/restaurants/:id/special-hours`

---

## 5. Photos / médias  ⚠️ (le plus technique)
Page : `/dashboard/photos`

**Modèle `Photo`**
- `id`, `restaurantId`, `url`, `type` (`restaurant` | `dish`), `label`, `isCover`, `order`

**À faire**
- [ ] **Stockage de fichiers** (Cloudinary / Supabase Storage / AWS S3 / UploadThing) — pas d'images en base
- [ ] Upload (URL signée ou via le service)
- [ ] Redimensionnement / compression
- [ ] Définir la photo de couverture, supprimer, réordonner
- [ ] Même mécanisme pour les photos de plats (§3)

**Endpoints**
- `POST /api/upload` (retourne une URL)
- `POST/PATCH/DELETE /api/restaurants/:id/photos`

---

## 6. Événements & annonces
Page : `/dashboard/events`

**Modèle `Event`**
- `id`, `restaurantId`, `title`, `description`, `date`, `published`, `coverUrl?`
- `dishes[]` : `{ id, name, price }` (menu dédié)

**À faire**
- [x] CRUD événements (`lib/events.ts`, sous-collection `restaurants/{id}/events`)
- [x] Toggle publié / brouillon
- [ ] (Plus tard) affichage public des événements publiés

**Endpoints**
- `GET/POST/PATCH/DELETE /api/restaurants/:id/events`

---

## 7. ~~Avis (reviews)~~ — HORS PÉRIMÈTRE MVP

Retiré. À rouvrir seulement quand il y aura du trafic — et à ce moment-là,
trancher d'abord : avis maison, ou simplement afficher la note Google ?

---

## 8. Statistiques / Analytics
Page : `/dashboard`

**À faire**
- [ ] Compter les **vues** de la fiche (incrément à chaque visite publique)

> Seule stat qui compte : c'est elle qui donne au restaurateur une raison de
> revenir mettre son menu à jour. Note moyenne, favoris et nb d'avis tombent avec §7.

**Endpoints**
- `POST /api/restaurants/:id/view` (tracking)

---

## 9. QR code du menu
Page : « QR Code menu » (à créer dans le dashboard)

**À faire**
- [ ] Générer un QR code pointant vers `https://…/[slug]/menu`
- [ ] Le stocker/afficher dans le dashboard
- [ ] Librairie : `qrcode` (npm)

---

## 10. Transversal (à ne pas oublier)
- [ ] **Autorisation** : middleware `restaurant.ownerId === session.userId` sur chaque écriture
- [ ] **Validation** des entrées (Zod) sur chaque endpoint
- [ ] **Sécurité** : rate limiting sur login, sanitize des inputs, CORS
- [ ] **Modération admin** : approuver nouveaux restaurants (`approved`) et avis/photos
- [ ] **Statut publié/brouillon** : un resto en brouillon n'apparaît pas côté public

---

## Notes de session
> On coche les cases au fur et à mesure. Espace pour les décisions prises
> (choix de stack, noms de tables, variables d'env, etc.).

- **Stack choisie : Firebase** (Auth + Firestore + Storage)
- Base de données : **Cloud Firestore** (projet `terangaspot`)
- Stockage fichiers : **Firebase Storage** (`terangaspot.firebasestorage.app`)
- Config front : `lib/firebase.ts` + variables `NEXT_PUBLIC_FIREBASE_*` dans `.env.local`
- Contexte d'auth : `lib/auth-context.tsx` (`AuthProvider` + `useAuth`)

### Étape 1 — Auth (fait côté code)
- [x] Init Firebase (`lib/firebase.ts`)
- [x] `AuthProvider` : `signupRestaurant`, `login`, `loginWithGoogle`, `logout`, état `user`/`profile`
- [x] `/auth` branché sur Firebase (email d'inscription resto ajouté)
- [x] Dashboard protégé (redirection `/auth` si non connecté) + déconnexion réelle
- [ ] **À FAIRE dans la console Firebase** :
  - Activer **Authentication → Sign-in method → Email/Password** (et Google)
  - Créer la base **Firestore** (mode production)
  - Coller les **Security Rules** (voir plus bas)

### Firestore Security Rules (à coller/mettre à jour dans la console)
> ⚠️ Mis à jour à l'étape 3 pour couvrir les sous-collections `categories` et `items`.
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Un user ne lit/écrit que son propre profil
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
    // Restaurants : lecture publique, écriture réservée au propriétaire
    match /restaurants/{rid} {
      allow read: if true;
      allow create: if request.auth != null && request.resource.data.ownerId == request.auth.uid;
      allow update, delete: if request.auth != null && resource.data.ownerId == request.auth.uid;

      // Sous-collections (menu : categories, items — et plus tard hours, events, photos)
      match /{document=**} {
        allow read: if true;
        allow write: if request.auth != null &&
          get(/databases/$(database)/documents/restaurants/$(rid)).data.ownerId == request.auth.uid;
      }
    }
  }
}
```

### Modèle Firestore (étape 1)
- `users/{uid}` : `{ email, role: "restaurant"|"visitor", restaurantId?, createdAt }`
- `restaurants/{id}` : `{ ownerId, slug, name, address, phones[], socials{}, description, area, status, approved, createdAt, updatedAt }`
