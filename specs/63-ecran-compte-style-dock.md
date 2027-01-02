# Spec 63 — Compte : l'écran au style du dock

> **Statut** : ✅ Implémenté (2027-01-02) · **Priorité** : 🟠 Moyenne · **Effort** : S–M · **Dépendances** : [spec 62](62-ecran-connexion-style-dock.md) (connexion au style du dock), [spec 25](25-page-compte-donnees.md) (page `/account`), [spec 22](22-compte-sync-admin.md) (sync), [spec 27](27-avatar-utilisateur.md) (avatar), [spec 39](39-sync-sans-chiffrement.md) (connecté = synchronisé).

## 1. Objectif

L'étape « compte ouvert » est aujourd'hui une fin de modale de fortune (ancien style + « Gérer mes données »), et la page `/account` a gardé le style d'avant la [refonte](42-refonte-mobile.md). Cette spec définit un **écran Compte unique au style du dock** — feuille du bas au téléphone, fenêtre centrée à l'ordinateur — qui donne un coup d'œil sur le compte et mène à la page `/account` **restylée** pour les actes engageants (bascules, export, suppression).

## 2. Valeur utilisateur

- **Rester dans la lecture** : l'écran Compte glisse par-dessus le lecteur au lieu d'un aller-retour de page (doctrine 22 : compte juste-à-temps, jamais une porte).
- **Un coup d'œil honnête** : avatar, courriel et état de la synchronisation visibles d'un seul geste.
- **Des actes à leur place** : export et suppression, engageants, restent sur la page dédiée et respirante (raison d'être de la spec 25), mais avec le langage visuel de l'app.

## 3. Périmètre

- **Inclus** :
  - l'écran Compte : **feuille du style du dock** au téléphone, **fenêtre du style du dock** à l'ordinateur, ouvertes par les entrées existantes du compte ;
  - le restylage de la page `/account` (mêmes fonctions, nouveau langage : tuiles, bascules-pilules, filets, titre serif) ;
  - le raccord de la fin de connexion (spec 62) vers cet écran.
- **Exclu (pour cette itération)** : **les bascules de synchronisation restent uniquement sur la page `/account`** (source unique, spec 25 §4.4 — la feuille n'en porte aucune) ; flux serveur (spec 26) ; carte de récupération de l'ancienne sync chiffrée (inchangée, sur `/account`) ; admin (spec 61).

## 4. Spécification fonctionnelle

### 4.1 Contenu de l'écran Compte (feuille / fenêtre)

Un écran court, en trois blocs :

1. **Carte d'identité** : avatar (seed = `user.id`, jamais le courriel — spec 27) + courriel tronqué + **ligne d'état de synchronisation** (« Synchronisé · à l'instant », « modifications en attente de connexion », « Synchronisation en pause ») — la molécule `SyncStatus` déjà en place sur `/account` (spec 39 §5.3).
2. **Gérer mes données** → page `/account` (bascules, export, suppression) ; en note : « Bascules, export, suppression ».
3. **Se déconnecter** : réversible, sans confirmation ; les données restent de part et d'autre. À la déconnexion, l'écran se referme et le dock remonte.

- La feuille ne porte **aucune bascule** : si la sync est en pause, l'état l'écrit (« Synchronisation en pause »), l'action correctrice vit dans « Gérer mes données ».
- Échap, ✕ ou le voile ferment sans rien changer.
- **Fin de connexion** (spec 62) : après « Connexion réussie · récupération… », la fenêtre de connexion laisse place à cet écran.

### 4.2 Page `/account` (restylée, fonctions inchangées)

La page garde son rôle ([spec 25](25-page-compte-donnees.md)) et ses hooks (`useSession`, store `account`, `downloadBackup`, `deleteAccount`, `LegacyRecoveryCard`) ; seule la mise en forme change : titre serif, cartes-tuiles, bascules-pilules, filets à la place des bordures fines. Suppression en **deux temps** inchangée (cf. §5.2). Accès **gated** par `proxy.ts` inchangé : hors session → retour à la racine.

## 5. UI / UX

### 5.1 Emplacement & déclencheurs

Les entrées existent déjà et ne changent pas d'endroit ; seule la *destination* devient l'écran Compte dès qu'une session existe :

```text
ORDINATEUR                                     TÉLÉPHONE
+-------------------------------------------+    +--------------------------------+
| logo      Genèse 2 ▾    ⌕ (◉)             |    | logo  Genèse 2 ▾   ○⌄          |
|                                           |    |                                |
|              texte                        |    |          texte                 |
|                                           |    |                                |
|    [ ⌕  H  Aa  Carnet ]                   |    | [ Carnet ‹Rech› Texte ]        |
+-------------------------------------------+    +--------------------------------+
(◉) = avatar du topbar (spec 27)                   Texte → feuille « Texte et
connecté : rangée e-mail du menu                   affichage », bas : rangée
Apparence → la fenêtre Compte ;                    avatar + courriel → feuille
c'est la session qui décide :                      Compte (au-dessus du dock) ;
sans session → la fenêtre de                       Carnet : « Retrouver sur tous
connexion (spec 62)                                vos appareils » → fenêtre
```

- Au téléphone, la feuille suit le rituel des feuilles du dock (specs 57–59) : le **dock descend d'abord** (`dock-away`), la feuille monte ; à la fermeture, l'inverse.
- L'écran Compte s'ouvre par `bym:open-account` (inchangé) — c'est la session qui décide connexion (spec 62) ou compte.
- Page `/account` : atteinte par « Gérer mes données » (feuille, fenêtre, fin de connexion) ou par l'URL directe (partageable).

### 5.2 Disposition

**Feuille Compte, téléphone** (style du dock, `DOCK_SHEET` — même surface et en-tête que « Version » (57), « Livre » (58), « Carnet » (48)) ; **fenêtre Compte, ordinateur** : même contenu, largeur max 24 rem — feuille et fenêtre rendent la même molécule :

```text
+---------------------------------------------------------+
|  Compte                                               ✕ |   ← feuille (téléphone) ou fenêtre (ordinateur)
|  +---------------------------------------------------+  |
|  | (◉)  vous@exemple.com                            |  |   ← carte identité : avatar 40 px,
|  |        ☁  Synchronisé · à l'instant              |  |
|  +---------------------------------------------------+  |      courriel 14 px, état 12 px
|  +---------------------------------------------------+  |
|  | Gérer mes données                               › |  |   ← rangée 44 px, chevron ;
|  |       (bascules, export, suppression)            |  |
|  +---------------------------------------------------+  |      mène à la page `/account`
|  +---------------------------------------------------+  |
|  | Se déconnecter                                   |  |
|  +---------------------------------------------------+  |
|  Aucun score, aucune statistique.                       |   ← 12 px atténués
+---------------------------------------------------------+
```

**Page `/account`, restylée** (mêmes rangs qu'aujourd'hui, langage du dock) :

```text
+═════════════════════════════════════════════════════════════════+
|  Compte & données                                   [ Lecture ] |   ← titre serif, pilule retour
|  vous@exemple.com                                               |
|  +-----------------------------------------------------------+  |
|  | (◉)  vous@exemple.com                                    |  |   ← carte identité + état de sync
|  |        ☁  Synchronisé · à l'instant                      |  |
|  +-----------------------------------------------------------+  |
|  Synchroniser sur mes appareils                           (⦿‒‒) |   ← bascules (source unique,
|        Synchroniser mes réglages                          (‒‒⦿) |
|        Police, thème, disposition…                              |   spec 25 §4.4)
|  ─────────────────────────────────────────────────────────────  |
|  Exporter mes données                                           |
|          Sauvegarde JSON locale, sans compte requis.            |
|  Supprimer mon compte                                           |   ← tuile destructive, rouge
|  Se déconnecter                                                 |
+═════════════════════════════════════════════════════════════════+

confirmation en deux temps :

+---------------------------------------------------------------+
| Ce qui est dans le cloud sera supprimé                       |
| définitivement. Ici, sur cet appareil, rien ne change.       |
| Confirmer ?                                                  |
|               [ Supprimer ]        [ Annuler ]                |
+---------------------------------------------------------------+
```

### 5.3 États & interactions

- **Connecté + actif** : état « Synchronisé · … » ; « Gérer mes données » en orange léger au survol.
- **Sync en pause** : l'état l'écrit (« Synchronisation en pause ») ; pas de bascule dans la feuille.
- **Hors ligne** : « modifications en attente de connexion » (compte des écritures en file, `SyncStatus`).
- **Suppression** : deux temps (bouton → tuile rouge) ; occupé : « … » ; puis retour à l'état hors compte (retour au lecteur comme aujourd'hui).
- **Déconnexion** depuis l'écran Compte : lève la session, verrouille la crypto, referme l'écran (dock remonté au téléphone).
- **Juste après la connexion** : la fenêtre de connexion laisse place à cet écran (pas d'étape de fortune).

### 5.4 Responsive

- Téléphone : **feuille du bas**, décollée de 12 px des bords, coins 22 px, hauteur bornée (88 dvh) ; le dock est caché le temps de l'ouverture.
- Ordinateur : **fenêtre** centrée (24 rem) ; page `/account` : conteneur `max-w-[68ch]` inchangé, rangées pleine largeur.

### 5.5 Thème clair/sombre & accessibilité

- Feuille et fenêtre : `SELECTION_SURFACE` (toujours sombres, même en clair), sans bordure.
- Page : page claire d'origine ; les tuiles utilisent les tokens adaptatifs (`bg-foreground/[0.08]`), le filet remplace `border-border`.
- a11y : feuille/fenêtre `role="dialog"` + piège à focus + Échap ; rangées de 44 à 48 px (cibles ≥ 44 px) ; bascules `role="switch"` + `aria-checked` ; tuile destructive `aria-label` explicite ; focus visible.

### 5.6 Micro-copy (FR)

- Titre de l'écran : « Compte » ; page : « Compte & données » (inchangé).
- Carte : courriel seul (l'avatar parle) ; état : « Synchronisé », « en attente de connexion », « Synchronisation en pause ».
- Rangées : « Gérer mes données » (note : « Bascules, export, suppression »), « Se déconnecter ».
- Page (inchangé sauf ton) : « Synchroniser sur mes appareils » / « Synchroniser mes réglages » (note : « Police, thème, disposition… ») / « Exporter mes données » (note : « Sauvegarde JSON locale, sans compte requis. ») / « Supprimer mon compte » → « Vos données cloud seront supprimées définitivement. Ici, sur cet appareil, rien ne change. Confirmer ? » → « Supprimer » / « Annuler ».
- Mention : « Aucun score, aucune statistique. » (doctrine 00).

## 6. Spécification technique

### 6.1 Fichiers (nouveaux / modifiés)

| Fichier | Changement |
| --- | --- |
| `src/presentation/components/molecules/m-account-summary.tsx` | **Nouveau** : le contenu commun (carte identité + `SyncStatus` + « Gérer mes données » + « Se déconnecter »), rendu dans la feuille (téléphone) et dans la fenêtre (ordinateur) |
| `src/presentation/components/molecules/m-account-dialog.tsx` | Étape « done » supprimée : session ouverte → rend l'écran Compte (feuille au téléphone via `BottomSheet` + `DOCK_SHEET`, fenêtre via `m-dock-panel` à l'ordinateur) ; fin de connexion → rend le même écran |
| `app/[locale]/account/page.tsx` | Restylage : tuiles `rounded-[14px] bg-foreground/[0.08]`, rangées de 48 px, filets, bascules-pilules ; hooks et actions inchangés |
| `src/presentation/components/atoms/a-floating-button.tsx` | Réutilise `DOCK_FIELD` / `DOCK_PILL` (spec 62) ; rien de neuf |
| — | `useSessionIndicator`, `SyncStatus`, `LegacyRecoveryCard`, `proxy.ts`, `bym:open-account` : inchangés |

### 6.2 Données & persistance

Aucune nouvelle persistance : la page lit/écrit le store `account` (`syncPaused`, `settingsSyncOptIn`) ; la feuille n'écrit rien — source unique des bascules = `/account` (spec 25 §4.4).

### 6.3 API / contraintes

Aucun appel nouveau : `DELETE /api/account` (suppression), `authClient.signOut`, `downloadBackup` (local). La feuille est purement écran : elle ne touche ni blobs ni sync.

## 7. Critères d'acceptation

- [ ] Connecté, toutes les entrées du compte (avatar du topbar, rangée e-mail, feuille Texte, fin de connexion) ouvrent l'écran Compte : feuille au téléphone, fenêtre à l'ordinateur — style du dock conforme aux schémas §5.2.
- [ ] L'écran montre : avatar (seed = `user.id`), courriel, état de sync (`SyncStatus`), « Gérer mes données », « Se déconnecter » ; **aucune bascule** (source unique = `/account`).
- [ ] Au téléphone, le dock descend avant l'ouverture de la feuille et remonte à sa fermeture (rituel specs 57–59).
- [ ] « Gérer mes données » mène à `/account` restylée, fonctions intactes : deux bascules (la 2ᵉ seulement si sync active), export JSON, suppression en deux temps, `LegacyRecoveryCard`.
- [ ] Déconnexion depuis l'écran Compte : session levée, crypto verrouillée, écran refermé, dock remonté, données locales intactes.
- [ ] Hors session, `/account` reste redirectée vers la racine (proxy) ; l'écran Compte n'apparaît jamais hors session.
- [ ] La fenêtre de connexion (spec 62) et l'écran Compte partagent le même vocabulaire visuel sans dupliquer les constantes.
- [ ] **Aucun score, aucune statistique** ; l'app reste lisible sans compte (doctrine 00).
- [ ] `tsc --noEmit` + `next build` verts ; non-régression `/account` actuelle (fonctionnalités) et sync (spec 39).

## 8. Risques & questions ouvertes

- **Une feuille sans bascules** peut surprendre celui qui cherche « tout là » : la note sous « Gérer mes données » (« Bascules, export, suppression ») l'oriente ; à revoir si les retours insistent.
- **Deux conteneurs, un contenu** (feuille/fenêtre) : géré par la molécule commune, mais à garder en revue pour ne pas diverger.
- **Retour depuis la page** : la pilule « Lecture » (`/read`) reste le seul retour — cohérent avec les autres pages, rien à ajouter.
- **Ouvert** : faut-il plus tard afficher le nombre d'appareils connectés (la spec 25 l'avait exclu : « pas d'API exposée ») ? Reste exclu tant qu'aucune API ne l'expose.
