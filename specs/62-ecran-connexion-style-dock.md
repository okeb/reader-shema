# Spec 62 — Connexion : la fenêtre au style du dock

> **Statut** : ✅ Implémenté (2027-01-02) · **Priorité** : 🟠 Moyenne · **Effort** : S · **Dépendances** : [spec 22](22-compte-sync-admin.md) (compte & sync), [spec 25](25-page-compte-donnees.md) (page `/account`), [spec 26](26-self-hosted-better-auth.md) (Better Auth), [spec 27](27-avatar-utilisateur.md) (avatar), [spec 39](39-sync-sans-chiffrement.md) (connecté = synchronisé). Suite directe : [spec 63](63-ecran-compte-style-dock.md) (l'écran Compte).

## 1. Objectif

La modale de connexion a gardé le style d'avant la [refonte mobile](42-refonte-mobile.md) (fond clair `bg-popover`, bordures fines, champs serrés) alors que toutes les fenêtres ajoutées récemment — fenêtre de note, choix du livre, carnet, lecteur du dock — partagent désormais la même surface sombre, le même titre serif et les mêmes cibles de 44 px. Les étapes et les appels serveur ne changent pas : la modale est reconstruite comme une **fenêtre au style du dock**.

## 2. Valeur utilisateur

- **Une seule app** : la connexion ressemble aux autres fenêtres ; plus de boîte « système » d'un autre âge.
- **Des cibles pour le pouce** : champs et boutons de 44 px, texte de saisie 16 px (sinon iOS zoome).
- **Le clavier sous contrôle** : au téléphone, la fenêtre s'ancre en haut de l'écran (comme pour écrire une note), le clavier la cache à peine ; on voit ce qu'on frappe.

## 3. Périmètre

- **Inclus** : la fenêtre de connexion (`m-account-dialog` reconstruite), ses étapes, ses déclencheurs (emplacements §5.1) et le vocabulaire visuel commun avec les menus récents.
- **Exclu (pour cette itération)** : l'après-connexion — l'écran « Compte » ([spec 63](63-ecran-compte-style-dock.md)) ; la page `/account` (spec 25, restylée dans la spec 63) ; les flux serveur (spec 26) ; la carte de récupération de l'ancienne sync chiffrée (spec 39 §4.3, vit sur `/account`) ; la page `/reinitialiser` (existe, inchangée) ; l'admin (spec 61).

## 4. Spécification fonctionnelle

Le flux ne change pas — mêmes étapes, mêmes appels (`authClient`) :

```text
e-mail ──Continuer──▶ mot de passe ──Se connecter / Créer──▶ connecté ──▶ écran Compte (spec 63)
  ▲                      │                     ▲
  └──── ‹ · Échap ───────┘                     └── « Mot de passe oublié ? »
                                                                        │  Envoyer
                                                                        ▼
                                                                      envoyé
```

- `email` : saisie du courriel → « Continuer ».
- `password` : segmenté « Se connecter / Créer un compte » ; création → e-mail de vérification demandé **sans bloquer** (best-effort, comme aujourd'hui) ; connexion → serveur Better Auth (spec 26).
- Session confirmée →, en silence, conversion de l'archive chiffrée d'avant spec 39 (mot de passe en mémoire le temps de la fenêtre, jamais stocké), puis rapprochement local ↔ cloud. **Jamais bloquant** : les échecs passent à la carte de récupération sur `/account`.
- `forgot-password` : message **identique** que le compte existe ou non (on ne fuite pas l'existence).
- Échap, ✕ ou le voile ferment à tout moment sans rien changer ; le local reste maître.
- Erreurs **sous le champ**, en 13 px rouge, jamais d'alerte bloquante.
- Ouverture par l'événement global `bym:open-account` (inchangé). Une session déjà ouverte à l'ouverture → l'écran Compte (spec 63).

## 5. UI / UX

### 5.0 Vocabulaire repris des menus récents

| Élément | D'où ça vient | Ce que ça dit |
| --- | --- | --- |
| Fenêtre | `m-dock-panel` — fenêtre de note (spec 60) | surface **toujours sombre et opaque** (`SELECTION_SURFACE`), coins 22 px, titre **serif 18 px gras**, croix ronde **44 px** ; en-tête fixe (seul le corps défile), pied fixe sous filet (`white/[10%]`) |
| Champs | tuiles du choix du livre (spec 58) | fond un ton plus clair (`bg-foreground/[0.08]`), coins 14 px, **44 px** de haut, texte **16 px** |
| Segmenté | onglets du carnet (spec 48) | conteneur `rounded-[14px] bg-black/40 p-1`, onglets de 40 px en coins 10 px ; actif : `bg-white/[0.12]` + semibold |
| Bouton principal | flèche « chapitre suivant » en fin de lecture (spec 44) | **orange plein** (`bg-primary`), texte contrasté, 44 px |
| Retour ‹ | « ‹ Livres » (spec 58) | flèche ronde 44 px, **orange** |
| Lien | « Mot de passe oublié ? » | 13 px atténués, orange au survol |

### 5.1 Emplacement & déclencheurs

Le compte reste **juste-à-temps** (spec 22 §5.1) : aucun raccourci au lancement, des entrées dans les coins des outils personnels.

```text
ORDINATEUR                                     TÉLÉPHONE
+-------------------------------------------+    +--------------------------------+
| logo      Genèse 2 ▾    ⌕ (⚙)             |    | logo  Genèse 2 ▾   ○⌄          |
|                                           |    |                                |
|              texte                        |    |          texte                 |
|                                           |    |                                |
|    [ ⌕  H  Aa  Carnet ]                   |    | [ Carnet ‹Rech› Texte ]        |
+-------------------------------------------+    +--------------------------------+
(⚙) menu Apparence (topbar droite)                 Texte → feuille « Texte et
déconnecté : « Se connecter » (bouton              affichage », bas :
orange d'origine, inchangé) → fenêtre              « Se connecter » (pilule
Connexion ; connecté : rangée e-mail →             orange) → fenêtre ;
l'écran Compte (spec 63)                           Carnet, bas : « Retrouver sur
                                                   tous vos appareils » → fenêtre
```

Les déclencheurs existent déjà (aucun changement d'endroit) : menu Apparence, feuille Texte, carnet. L'appelant ferme d'abord sa feuille, puis la fenêtre monte — le voile (`z-60`) couvre le dock (`z-30`) : pas de descente du dock nécessaire.

### 5.2 Disposition

**Étape « e-mail »** (fenêtre ancrée en haut au téléphone, centrée à ~10 % du haut à l'ordinateur, largeur max 28 rem) :

```text
+---------------------------------------------------------+
|  Connexion                                            ✕ |   ← titre serif 18 px, croix 44 px
|  Retrouvez vos notes, signets et votre position         |   ← 13 px atténués
|  de lecture sur tous vos appareils.                     |
|                                                         |
|  +---------------------------------------------------+  |
|  | vous@exemple.com                                 |  |   ← champ 44 px, coins 14 px,
|  +---------------------------------------------------+  |      texte 16 px
|                                                         |
|  +---------------------------------------------------+  |
|  |                     Continuer                     |  |   ← pilule orange pleine,
|  +---------------------------------------------------+  |      désactivée si le champ est vide
|  Aucun score, aucune statistique.                       |
+---------------------------------------------------------+
```

**Étape « mot de passe »** (segmenté en haut, ‹ au retour) :

```text
+---------------------------------------------------------+
|  ‹   Connexion                                        ✕ |
|  +---------------------------------------------------+  |
|  | [ Se connecter ]       Créer un compte           |  |   ← segmenté : onglets du carnet,
|  +---------------------------------------------------+  |      actif : fond blanc 12 %
|  +---------------------------------------------------+  |
|  | vous@exemple.com                                 |  |   ← repris de l'étape 1
|  +---------------------------------------------------+  |
|  +---------------------------------------------------+  |
|  | Mot de passe                                     |  |   ← autocomplete courant / nouveau
|  +---------------------------------------------------+  |
|  Mot de passe oublié ?                                  |   ← lien 13 px, aligné à droite
+---------------------------------------------------------+
|  |                 [ Se connecter ]                  |  |   ← pied fixe (filet au-dessus)
+---------------------------------------------------------+
```

En mode « Créer un compte », le pied devient « Créer mon compte » (mêmes champs).

**Étape « mot de passe oublié »**, puis sa confirmation :

```text
+---------------------------------------------------------+
|  ‹   Connexion                                        ✕ |
|  Mot de passe oublié ?                                  |
|  Si un compte existe, un lien arrive par e-mail.        |
|  +---------------------------------------------------+  |
|  | vous@exemple.com                                 |  |
|  +---------------------------------------------------+  |
+---------------------------------------------------------+
|  |         [ Envoyer le lien de connexion ]          |  |   ← pied fixe
+---------------------------------------------------------+

        puis (message identique, le compte existe ou non)

+---------------------------------------------------------+
|  Connexion                                            ✕ |
|                            ✉                            |
|  Si un compte existe pour …, un lien arrive. Lisez      |
|  votre boîte (et les spams). Le lien expire vite.       |
|  +---------------------------------------------------+  |
|  |               Retour à la connexion               |  |
|  +---------------------------------------------------+  |
+---------------------------------------------------------+
```

### 5.3 États & interactions

- **Occupé** : le bouton du pied grise et affiche « Envoi… » ; les champs restent visibles.
- **Erreur** : 13 px rouge sous le champ fautif (« Email ou mot de passe incorrect. » / « Un compte existe déjà pour cet email. »).
- **Retour** : ‹ (en-tête) revient d'une étape ; Échap ferme tout.
- **Connecté** (session déjà ouverte) : la fenêtre rend l'écran Compte (spec 63) au lieu du formulaire.
- **Après réussite** : le pied affiche « Connexion réussie · récupération de vos notes… » le temps du rapprochement, sobre (doctrine 00 : décrit, ne célèbre pas), puis passe à l'écran Compte (spec 63).

### 5.4 Responsive

- Téléphone : fenêtre ancrée en haut sous le bord sûr (`m-dock-panel` fait exactement cela — pattern de la note), largeur `100 %` moins 24 px, hauteur bornée ; le corps défile si le clavier l'exige.
- Ordinateur : centrée à `top: 10 vh`, largeur max 28 rem, voile noir 40 % + flou.

### 5.5 Thème clair/sombre & accessibilité

- Surface `SELECTION_SURFACE` : **toujours sombre, même en mode clair** (comme le dock et la barre de sélection), sans bordure.
- `role="dialog"` + `aria-modal`, titre accessible « Connexion », piège à focus, Échap, défilement du fond verrouillé.
- Champs : `type="email"` + `autocomplete="email"`, `type="password"` + `autocomplete="current-password"` / `new-password`, labels accessibles ; focus visible (liseré orange).
- `prefers-reduced-motion` : entrée coupée, comme partout.

### 5.6 Micro-copy (FR)

- Titre : « Connexion ».
- Intro : « Retrouvez vos notes, signets et votre position de lecture sur tous vos appareils. »
- Boutons : « Continuer » / « Se connecter » / « Créer un compte » (segmenté) / « Créer mon compte » / « Envoyer le lien de connexion » / « Retour à la connexion ».
- Lien : « Mot de passe oublié ? ».
- Rassure : « Vos données actuelles sont conservées et suivies. Rien ne se perd. » · « Aucun score, aucune statistique. » (doctrine [spec 00](00-principes-gamification.md))
- Réussite : « Connexion réussie · récupération de vos notes… ».

## 6. Spécification technique

### 6.1 Fichiers (nouveaux / modifiés)

| Fichier | Changement |
| --- | --- |
| `src/presentation/components/molecules/m-account-dialog.tsx` | Reconstruite sur `m-dock-panel` (mêmes étapes, même machine à états, mêmes appels `authClient`, `convertLegacy`, `migrate`) ; téléphone = ancrée en haut, ordinateur = centrée |
| `src/presentation/components/atoms/a-floating-button.tsx` | Nouvelle constante `DOCK_FIELD` (champ 44 px, coins 14 px, `bg-foreground/[0.08]`, texte 16 px) à côté de `DOCK_PILL` |
| — | `bym:open-account`, `proxy.ts`, `/reinitialiser`, carte de récupération : **inchangés** |

### 6.2 Données & persistance

Aucune nouvelle donnée : la conversion silencieuse de l'archive chiffrée et le rapprochement local ↔ cloud passent par `lib/sync` (spec 39), inchangés.

### 6.3 API / contraintes

`authClient` (Better Auth, spec 26) : `signIn.email`, `signUp.email`, `sendVerificationEmail` (best-effort), `requestPasswordReset`, `signOut`. Le mot de passe validé ne dure que la vie de la fenêtre (mémoire, jamais stocké).

## 7. Critères d'acceptation

- [ ] La fenêtre a le style du dock : surface sombre opaque, titre serif « Connexion », croix 44 px, pied fixe sous filet ; conforme aux schémas §5.2.
- [ ] Champs de 44 px, texte de saisie 16 px ; bouton principal orange plein, grisé quand invalide.
- [ ] « Se connecter » (menu Apparence, ordinateur), « Se connecter » (feuille Texte, téléphone) et « Retrouver sur tous vos appareils » (carnet) ouvrent cette fenêtre — après fermeture de leur feuille.
- [ ] Connexion, création, mot de passe oublié fonctionnent comme avant (mêmes appels, mêmes messages d'erreur inline).
- [ ] À l'inscription, l'e-mail de vérification part sans bloquer.
- [ ] Session déjà ouverte à l'ouverture → l'écran Compte (spec 63) se rend.
- [ ] À la réussite : « Connexion réussie · récupération… », puis écran Compte ; aucun écran de fanfare.
- [ ] Échap, ✕ et le voile ferment sans perte ; le local intact.
- [ ] **Aucun score, aucune statistique** (doctrine 00) ; l'app reste lisible sans compte.
- [ ] `tsc --noEmit` + `next build` verts ; non-régression des flux serveur (spec 26).

## 8. Risques & questions ouvertes

- **Clavier sur petits écrans** : l'ancrage en haut règle le cas courant ; le corps défile pour le reste (pattern de la note, déjà éprouvé).
- **Placeholders sur fond 8 %** : rester en `text-muted-foreground` sur la surface sombre — à vérifier en mode clair (la surface reste sombre : devrait tenir).
- **Transitions feuille → fenêtre** : l'appelant ferme sa feuille avant d'ouvrir la fenêtre ; si le rendu est sec, un délai de 250 ms suffit (déjà fait pour la recherche).
- **Ouvert** : le segmenté garde-t-il l'onglet choisi d'une ouverture à l'autre ? Non — chaque ouverture repart de l'étape e-mail (comme aujourd'hui).
