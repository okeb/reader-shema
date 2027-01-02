# Changelog

Toutes les versions notables du lecteur ShemaProject sont documentées ici.

Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/).
Seuls les changements **perceptibles par l'utilisateur** figurent ici : aucune information
d'implémentation (architecture, schéma, cryptographie, API, identifiants internes) n'est
divulguée. La cohérence est vérifiée par `pnpm changelog:check`.

## [Unreleased]

## [0.35.3] : 2027-01-02

### Modifié

- **Texte et affichage : le résultat se voit en direct** — la feuille laisse le chapitre visible au-dessus d'elle, l'assombrissement disparaît dès le premier réglage et le verset en cours garde sa place.
- **Recherche : le curseur d'écriture suit ta couleur** — il prend la couleur d'accent choisie dans les réglages, comme dans les champs qui filtrent les livres et les icônes.
- **Bouton Rechercher sur téléphone** — au toucher, la couleur remplit toute la pastille, flèches de chapitre comprises.

## [0.35.2] : 2027-01-02

### Modifié

- **Thème sombre : boutons du haut plus visibles** — le livre et la version se détachent du fond par un léger gris.
- **Texte et affichage : un voile sombre derrière la feuille** — le chapitre s'assombrit à l'ouverture, comme pour le carnet.

### Corrigé

- **iPhone : plus de texte derrière l'heure** — en faisant défiler un chapitre, le haut de l'écran reste uni au-dessus de la barre.

## [0.35.1] : 2027-01-02

### Modifié

- **Qui parle : la lumière remplace le trait** — les paroles en cours restent en pleine lumière, les autres paroles du même personnage passent en demi-teinte et le reste du texte s'estompe.
- **Verset révisé : une feuille au style du dock** — l'avant/après s'ouvre comme les passages liés, avec la référence en titre et la croix toujours visible.

### Corrigé

- **Qui parle : le texte ne clignote plus à la fermeture** — la lumière revient doucement sur tout le chapitre, y compris quand les mots d'origine sont affichés.
- **Verset révisé : le mot retiré se lit mieux** sur fond sombre.

## [0.35.0] : 2027-01-02

### Ajouté

- **Écoute : le texte se colore au fil de la voix** — dans le verset en cours, les mots déjà lus sont surlignés à mesure que la lecture avance.
- **Écoute : la page suit le verset lu** — l'écran défile tout seul ; il vous laisse la main si vous faites défiler, et toucher la référence dans le lecteur ramène au verset lu et relance le suivi. Réglage « Suivre la lecture » pour l'arrêter.

### Modifié

- **Feuille « Écoute » plus compacte** — « Arrêter » passe en haut, à côté de la croix, et les vitesses tiennent sur une ligne sous les boutons de lecture.
- **Arrêter l'écoute se voit** — le bouton de lecture devient un carré « stop » un instant, puis le lecteur se referme.
- **Écoute : plus d'icône animée après le verset lu** — le texte coloré suffit à le repérer, et la pause se trouve dans le lecteur.

### Corrigé

- **Écoute : le verset terminé ne clignote plus** au passage au verset suivant.

## [0.34.0] : 2027-01-02

### Modifié

- **L'historique s'ouvre en feuille, comme le carnet** : des rangées plus lisibles avec la version lue, le chapitre en cours marqué, la croix de retrait toujours visible ; toucher une rangée y mène et referme la feuille.
- **Connexion : une fenêtre au style du dock** — champs plus grands, un sélecteur « Se connecter / Créer un compte », le bouton de l'étape toujours en bas.
- **Compte : un écran de passage** — une feuille au téléphone, une fenêtre à l'ordinateur, avec l'avatar, le courriel, l'état de la synchronisation, « Gérer mes données » et « Se déconnecter » ; la page Compte & données adopte le même style.
- **Boutons « Écouter » et « Infos » du titre plus visibles** et un peu plus grands.
- **Qui parle : le trait s'efface toujours des deux côtés vers le milieu** — le choix de l'effacement disparaît des infos du chapitre.

## [0.33.1] : 2027-01-02

### Modifié

- **Qui parle : un trait plus fin** — le soulignement des paroles passe de 3 à 2 px d'épaisseur.

## [0.33.0] : 2027-01-02

### Ajouté

- **Qui parle : le trait s'efface à la fermeture** — les paroles soulignées partent en un balayage continu, des deux côtés vers le milieu ou depuis la gauche selon le réglage choisi dans les infos du chapitre (onglet « Personnages et scènes »).

## [0.32.0] : 2027-01-02

### Ajouté

- **Comparateur : des squelettes** remplacent les textes « Chargement… » pendant le chargement de l'original et des versions.
- **Fiche d'un mot d'origine (lecture)** : squelettes de mots et de puces pendant la recherche.

### Modifié

- **Personnage choisi : un gros trait souligné** remplace le fond coloré — le texte reste en couleur normale, la couleur passe dans le trait.
- **Strong → normal : le texte bascule en fondu** (0,3 s), l'ancre du navigateur garde le verset lu devant les yeux, plus de perte de place.
- **Le verset en cours d'écoute brille discrètement** (léger balayage de la couleur d'accent) et s'éteint à la pause.

## [0.31.1] : 2027-01-01

### Corrigé

- **Panneau « i » de Luc, Jean, Ruth et Aggée relu** : les paroles s'allument sans déborder sur le récit ni sur la réplique suivante, les paroles qui manquaient sont ajoutées (la parabole des vignerons, l'économe et ses débiteurs, Nicodème…), plusieurs locuteurs sont rectifiés (les disciples de Jean, la Samaritaine, les deux hommes au tombeau…), et les noms suivent le texte lu (Boaz, Zachée, Sychar).
- **Lieux** : des cartes ajoutées là où l'action se passe (Nazareth, Jérusalem, le mont des Oliviers, Bethsaïda, Jéricho…) et retirées là où le texte ne nomme pas le lieu ; la page de Moab et celle de Bethléhem sont précisées.

## [0.31.0] : 2027-01-01

### Ajouté

- **Jean s'ouvre au panneau « i »** : les chapitres 1 à 5 — l'appel des premiers disciples, la noce de Qanah, Nicodème de nuit, la Samaritaine à la source de Yaacov, l'officier du roi et la piscine Béthesda ; qui parle, les lieux, les scènes et les sources.

## [0.30.0] : 2027-01-01

### Ajouté

- **Carnet : la date de la dernière modification de la note** s'affiche au-dessus d'elle dans la liste, en tout petit et discret (12/01/2027, « hier », « 2 h »…).

## [0.29.0] : 2027-01-01

### Ajouté

- **Luc complet au panneau « i »** : les 24 chapitres sont désormais renseignés, de la Nativité à l'ascension — qui parle, les lieux, les scènes et les sources (l'ajout précédent n'en couvrait que 10).
- **« Comparer » : la définition du mot original** — toucher un mot, original ou traduit, ouvre sous le verset une carte repliable avec la translittération, la morphologie et la définition du mot source.

### Corrigé

- **« Comparer » : l'appariement devient symétrique** — toucher un mot dans n'importe quelle ligne (texte original ou une version) allume son équivalent dans les autres lignes et le texte original.
- **« Comparer » : le mot apparié s'affiche en couleur vive** — accent plein, texte inversé, visible sur les deux thèmes.

## [0.28.0] : 2027-01-01

### Ajouté

- **Luc complet au panneau « i »** : les 24 chapitres sont désormais renseignés, de la Nativité à l'ascension — qui parle, les lieux, les scènes et les sources (l'ajout précédent n'en couvrait que 10).
- **« Comparer » : la définition du mot original** — toucher un mot, original ou traduit, ouvre sous le verset une carte repliable avec la translittération, la morphologie et la définition du mot source.

### Corrigé

- **« Comparer » : l'appariement devient symétrique** — toucher un mot dans n'importe quelle ligne (texte original ou une version) allume son équivalent dans les autres lignes et le texte original.

## [0.27.0] : 2027-01-01

### Ajouté

- **« Comparer » : la définition du mot original** — toucher un mot, original ou traduit, ouvre sous le verset une carte repliable avec la translittération, la morphologie et la définition du mot source.
- **« Comparer » : l'appariement devient symétrique** — toucher un mot dans n'importe quelle ligne (texte original ou une version) allume son équivalent dans les autres lignes et le texte original.
- **Luc complet au panneau « i »** : les 24 chapitres sont désormais renseignés, de la Nativité à l'ascension — qui parle, les lieux, les scènes et les sources (l'ajout précédent n'en couvrait que 10).

## [0.26.0] : 2027-01-01

### Ajouté

- **Le panneau « i » s'ouvre sur Luc** : qui parle, les lieux et les scènes des chapitres 1 à 10 (la suite arrive : 11 à 24 en cours) ; la page du lieu **Jéricho** s'ajoute aux pages existantes.
- **« Comparer » gagne le texte original** : le verset en hébreu ou en grec peut s'afficher au-dessus des versions (toggle mémorisé) ; toucher un mot, original ou traduit, allume son correspondant ; dans la version que tu lis, les mots concernés sont soulignés.

### Modifié

- **Notes : la note et ses versets se distinguent à la lecture** — dans la fiche d'une note, le texte de la note et celui des versets n'ont plus la même typographie.

## [0.25.0] : 2027-01-01

### Ajouté

- **Le panneau « i » s'ouvre sur Aggée, Ruth et Jonas** : qui parle, les lieux et les scènes du chapitre (à la suite de Marc), et des sources en bas de l'onglet « Personnages et scènes » pour vérifier, et aller plus loin.
- **Les notes, plus faciles à consulter** : dans le carnet, l'onglet Notes affiche les notes en listes ; les pilules des versets sélectionnés pendant la lecture s'allument ; un chevron ouvre la note en lecture seule, ses versets visibles ; associer un verset à une note insère sa citation dans le texte.
- **Lieux dans les pages** : Bethléhem, Moab, Joppé, Tarsis et Ninive gagnent leur page de lieu.

## [0.24.0] : 2027-01-01

### Ajouté

- **Écouter la sélection** : un bouton « Écouter », à côté de « Copier », lit seulement les versets que tu as choisis. Pendant la lecture, il s'anime ; touche-le pour arrêter.

## [0.23.1] : 2027-01-01

### Corrigé

- **Barre du haut** : sur iPhone, le texte ne défile plus au-dessus de la barre, entre le bord de l'écran et le logo.

## [0.23.0] : 2027-01-01

### Ajouté

- **Écoute dans le dock** : au téléphone, le lecteur audio fait désormais partie du dock, au-dessus des boutons. Quand tu descends dans le texte, le dock se transforme en une petite pilule (pause et « Genèse 2:9 »), puis reprend sa forme quand tu remontes.
- **Feuille « Écoute »** : touche la référence du verset lu pour passer au verset précédent ou suivant, choisir la vitesse (de 0,75 × à 1,5 ×), enchaîner le chapitre suivant, revenir au verset lu ou arrêter.

### Modifié

- **Rechercher** : au téléphone, toucher « Rechercher » dans le dock ouvre directement le clavier.

## [0.22.1] : 2027-01-01

### Modifié

- **Barre du haut** : le logo, le livre et la version ne sont plus collés au bord de l'écran, une petite marge les en sépare.

## [0.22.0] : 2027-01-01

### Ajouté

- **Choisir un livre** : au téléphone, « Genèse 2 ▾ » ouvre une feuille sombre, comme le dock. Elle montre d'abord les chapitres du livre lu, en grandes tuiles ; « Livres » mène à tous les livres, rangés par partie, avec un filtre.
- **Questions en lisant** : si tu lis sans jouer, une petite pastille au bout du verset qui répond (« Et la pomme ? ») montre la réponse d'un toucher.

### Modifié

- **Questions en lisant** : la question du haut tient sur une ligne discrète, son dessin à gauche. La réponse s'ouvre dans une carte orange. En Genèse 2, la pomme tombe et ne laisse qu'un contour vide : le texte ne nomme jamais le fruit.

## [0.21.3] : 2027-01-01

### Modifié

- **Fin de chapitre** : dans les tuiles « Précédent » et « Suivant », le chapitre s'affiche juste sous la flèche, à la même hauteur des deux côtés ; au premier chapitre d'un livre, « Livre précédent ».

## [0.21.2] : 2027-01-01

### Modifié

- **Mots d'origine** : le mot dont la fiche est ouverte retrouve un fond léger, sur le mot français seulement.

## [0.21.1] : 2027-01-01

### Modifié

- **Mots d'origine** : le mot dont la fiche est ouverte est souligné, et son mot grec ou hébreu passe en gras, au lieu d'être encadré.

## [0.21.0] : 2026-12-31

### Ajouté

- **Personnages et scènes** : au téléphone, le bouton « i » montre qui parle et où se passe chaque chapitre de Marc. Touche un nom : ses paroles s'allument dans le texte, et deux flèches mènent de l'une à l'autre.
- **Lieux** : quatorze lieux de Marc ont leur page, avec une carte, les grands passages, ce qu'on en sait vraiment et des liens pour aller plus loin.
- **Plan du chapitre** : le bouton « i » liste les parties du chapitre, dans tous les livres.
- **Questions en lisant** : au téléphone, sur dix-neuf chapitres, une question se cherche dans le texte. Touche le verset qui répond : une piste te guide, et l'explication s'ouvre dessous. Rien n'est noté.

### Modifié

- **Questions au choix** : au téléphone, elles viennent après la lecture du chapitre. Une réponse différente n'est plus signalée en rouge.
- **Questions et versions** : avec la Segond et la Darby, les questions emploient les noms usuels.
- **Questions de chapitre** : elles sont toutes réécrites pour faire découvrir quelque chose : une idée reçue que le texte corrige, un mot hébreu ou grec, un détail que l'on survole. Chaque réponse se vérifie dans le passage.

## [0.20.0] : 2026-12-31

### Ajouté

- **Mots d'origine sous le texte** : dans « Texte », coche Grec (ou Hébreu), Prononciation ou Numéro pour voir sous chaque mot français le mot d'origine qui lui correspond. Une ligne en haut du chapitre rappelle ton choix, et le verset que tu lis reste à sa place quand l'affichage change.
- **Fiche d'un mot** : touche un mot pour voir son sens dans le dictionnaire, les autres façons dont il est traduit ailleurs, le verset en grec ou en hébreu, et passer au mot voisin avec les flèches. Le bouton « α Grec » du panneau d'un verset annote ce verset seul.

### Modifié

- **Fin de chapitre** : tout en bas de la page, la tuile « Suivant » prend un orange léger pour t'inviter à continuer.

## [0.19.4] : 2026-12-31

### Corrigé

- **Changement de chapitre** : le texte du nouveau chapitre apparaît de nouveau en fondu, verset après verset, un peu plus vite qu'avant.

## [0.19.3] : 2026-12-31

### Modifié

- **Fin de chapitre** : « Suivant » a le même style que « Précédent », au-dessus du nom du chapitre ; la tuile passe en orange vif quand tu la touches et quand tu arrives tout en bas de la page.

## [0.19.2] : 2026-12-31

### Modifié

- **Confirmations** : la coche sur les boutons laisse place à un petit message en haut de l'écran après chaque action (copie, note ajoutée ou enregistrée, verset ajouté à une étude, surlignage, étude créée ou copiée), qui disparaît ensuite.
- **Fin de chapitre** : deux tuiles côte à côte remplacent la grande carte orange : « Précédent » à gauche, « Suivant » à droite avec l'intertitre du chapitre.
- **Copier** : un seul geste copie le texte du verset et son lien ; le menu de partage est retiré.

### Corrigé

- **Défilement** : la page ne reste plus bloquée après avoir ouvert puis fermé certains menus.

## [0.19.1] : 2026-12-31

### Modifié

- **Doodles** : le dessin a désormais la taille du logo et ne déborde plus ; le point de couleur sur le logo est retiré.

## [0.19.0] : 2026-12-31

### Ajouté

- **Études** : dans « Modifier », choisis une icône pour ton étude parmi des suggestions, ou cherche-la dans toute la collection d'icônes ; elle remplace la pastille de couleur dans les listes.

### Modifié

- **Carnet** : chaque bouton a son icône à côté du libellé (Études, Surlignés, Notes, Créer, Modifier, Supprimer).
- **Carnet** : Études, Surlignés et Notes deviennent de vrais onglets ; le contenu glisse depuis la gauche ou la droite selon l'onglet choisi.
- **Listes vides** : le carnet, l'historique et le choix d'étude montrent une icône, un titre et le geste à faire.
- **Barre du haut** : elle est collée tout en haut de l'écran, sans marge au-dessus.

## [0.18.2] : 2026-12-31

### Modifié

- **Menus** : le titre et la croix restent en haut de chaque feuille ; seul le contenu défile dessous.

## [0.18.1] : 2026-12-31

### Corrigé

- **Doodle sur iPhone** : le doodle reprend sa place en haut à gauche, au lieu de s'afficher au milieu de la barre.

## [0.18.0] : 2026-12-31

### Modifié

- **Doodles** : comme sur Google ou YouTube, le doodle joue quelques secondes puis laisse la place au logo, qui reste ; il revient à l'arrivée sur l'accueil et à chaque chapitre. Un point de couleur sur le logo rappelle l'occasion. Toucher le doodle ou ce point ouvre une feuille avec le dessin en grand, son explication, les versets à lire et un lien « En savoir plus » vers Wikipédia. La ménorah est un peu plus petite.
- **Comparer** : une ligne par version, avec sa pastille ; les mots qui changent par rapport à ta version sont surlignés.
- **Passages liés** : chaque passage tient en deux lignes ; touche-le pour l'ouvrir.
- **Barre du haut** : quand tu fais défiler, un voile discret passe derrière elle pour que le texte ne se mélange plus aux boutons.
- **Blocs** : les menus et les feuilles n'ont plus de bordure.

## [0.17.1] : 2026-12-31

### Corrigé

- **Doodle de Hanoukka** : la ménorah remplace le logo chaque année, du 25 décembre au 1er janvier.

## [0.17.0] : 2026-12-31

### Ajouté

- **Lecture audio** : pendant l'écoute, un petit lecteur flotte au-dessus du dock pour mettre en pause, reprendre ou arrêter. Choisis d'enchaîner le chapitre suivant ou de t'arrêter à la fin du chapitre ; ton choix est gardé.
- **Écran d'accueil du téléphone** : quand tu ajoutes le site à l'écran d'accueil sur iPhone ou Android, il apparaît avec le logo doré et le nom « ShemaBible ».

## [0.16.0] : 2026-12-31

### Ajouté

- **Présenter** : depuis une étude, « Présenter » l'affiche en plein écran, un verset à la fois en très grand, ta note dessous. Avance avec les flèches, d'un geste ou au clavier ; masque les notes pour montrer l'écran ; règle la taille du texte. L'écran ne se met pas en veille.
- **Études** : une étude s'ouvre maintenant pour être relue au calme, chaque verset en entier avec sa note. « + Verset » cherche un passage ou un mot et l'ajoute ; « Copier toute l'étude » copie les versets et les notes. « Modifier » permet de renommer, de changer l'ordre et de retirer un verset, avec « Annuler » si tu te trompes.

### Modifié

- **Notes** : la fenêtre de note prend le style du reste de l'app et s'ouvre en haut de l'écran, au-dessus du clavier. « Noter » sur un verset sans note ouvre tout de suite la page d'écriture.
- **Menus** : les textes des nouveaux menus (recherche, carnet, panneau du verset, passages liés) sont plus petits, à l'échelle du reste de l'app.

## [0.15.0] : 2026-12-31

### Ajouté

- **Recherche par mot** : tape un mot, « paralytique » ou « péchés », pour trouver les versets qui le contiennent dans la version que tu lis, sans souci des accents ni des majuscules. Le mot est surligné dans chaque verset ; touche-le pour l'ouvrir. Une référence comme « Mc 1:7 » marche toujours, même sans connexion.

### Modifié

- **Rechercher** : un nouveau panneau, avec tes passages lus récemment et quelques idées à essayer.

- **Panneau du verset sur téléphone** : de grandes tuiles pour Grec, Comparer et Renvois, quatre feutres clairs (jaune, vert, bleu, rose) et les boutons Noter et Étude bien visibles. Un verset surligné dans une ancienne couleur garde sa pastille, pour retirer le surlignage.
- **Passages liés** : les renvois d'un verset s'ouvrent dans une feuille, chaque passage en toutes lettres dans la police de lecture.

## [0.14.0] : 2026-12-31

### Ajouté

- **Accueil au retour sur téléphone** : reprends au verset où tu t'étais arrêté, retrouve ton étude en cours et un verset que tu avais surligné, puis tes passages lus récemment.
- **Comparer un verset** : touche un verset, puis « Comparer », pour le lire dans chaque version, les mots qui diffèrent soulignés.
- **Mon carnet** : un seul endroit pour tes études, tes versets surlignés et tes notes, sur téléphone comme sur ordinateur. Ouvre une étude pour remettre ses versets dans l'ordre de ton choix.
- **Études** : range un verset dans une ou plusieurs études avec « Étude », ou crée-en une sur place. Tes signets et tes favoris y sont repris automatiquement, sans rien perdre.

### Modifié

- **Panneau du verset** : toucher un verset ouvre trois groupes, Comprendre (Grec ou Hébreu, Comparer, Renvois), Surligner (six couleurs, sans détour) et Garder (Noter, Étude). Sur ordinateur, la barre flottante reprend les mêmes groupes. « Noter » n'apparaît que pour des versets qui se suivent.
- **Signets, notes et favoris** : leurs panneaux laissent place au carnet. Rien n'est perdu : tes signets et tes favoris y deviennent des études.
- **Audio d'un verset** : par défaut, le bouton n'apparaît que sur le verset touché.
- **Dock sur téléphone** : il prend la forme d'une pilule, et Carnet et Texte s'éclairent en rond au survol.

## [0.13.4] : 2026-12-31

### Modifié

- **Dock** : il n'a plus de bordure.
- **Choix de la version** : chaque Bible se présente par sa couverture, son traducteur, son édition et ses droits, au lieu d'un début de verset. Segond 1910 et Darby 1885 ont désormais leur couverture, tirée de leur page de titre d'origine.
- **Réglages du texte sur téléphone** : « Texte et affichage » prend l'apparence du dock, comme le choix de la version. Les réglages sont rangés en sections repliables : polices, espacement du texte, couleur, logo, repères dans le texte et lecture. Un petit schéma montre l'effet de chaque choix : thème, interligne, largeur, fond, disposition, colonnes et repères. Le dock s'efface pendant les réglages et revient après la fermeture.

## [0.13.3] : 2026-12-31

### Modifié

- **Choix de la version sur téléphone** : la feuille « Version » prend l'apparence du dock, qui s'efface le temps du choix. Chaque Bible affiche sa couverture à côté de son verset, et les versions sont mieux espacées. Un trait sépare la liste de la comparaison.

## [0.13.2] : 2026-12-31

### Modifié

- **Dock sur téléphone** : « Rechercher » et les flèches du chapitre précédent et suivant sont de nouveau réunis dans une même pastille au centre, les flèches à l'intérieur, comme dans l'ancien choix du chapitre. La loupe et le mot « Rechercher » sont côte à côte. Au survol, tous les boutons du dock prennent le même fond orange léger.

## [0.13.1] : 2026-12-31

### Modifié

- **Dock sur téléphone** : il prend l'apparence de la barre qui s'ouvre quand tu touches un verset. Même fond sombre, mêmes coins arrondis, mêmes icônes avec leur nom dessous : Carnet, Précédent, Rechercher, Suivant et Texte. Le menu du Carnet ressemble à celui de « Plus ».
- **En-tête du chapitre** : il retrouve sa présentation d'avant, sans le grand numéro.
- **Version en haut à droite** : la pastille a la même hauteur et la même taille de texte que le choix du livre au centre.

## [0.13.0] : 2026-12-31

### Ajouté

- **Lire la suite** : sur téléphone, sous le dernier verset, une carte propose le chapitre suivant avec son premier intertitre, ou le livre suivant au dernier chapitre. Un lien ramène au chapitre précédent. La flèche › du dock s'allume en fin de lecture, et un balayage horizontal sur le texte change de chapitre, sans gêner le geste retour du téléphone. Le nouveau chapitre s'ouvre en haut de page.
- **Première visite sur téléphone** : l'accueil montre un texte plutôt qu'un logo. « Qu'avez-vous envie de lire ? » propose un début de récit, une prière ou une parole de sagesse, affichés en grand ; « Lire » ouvre le chapitre sur ce verset. Tu peux aussi chercher un passage, choisir un chapitre, ou découvrir pourquoi deux Bibles ne disent pas le même mot. Cet accueil laisse la place à l'accueil habituel dès ta première lecture.

### Modifié

- **Barre du haut sur téléphone** : la version lue s'affiche en haut à droite. La toucher ouvre le choix de la version, qui montre le même verset dans chaque traduction, et la comparaison. Le numéro du chapitre s'affiche en grand à côté du titre.
- **Réglages sur téléphone** : la roue et « Aa » ne font plus qu'un. « Aa » ouvre « Texte et affichage », une feuille qui monte du bas sans assombrir le texte, pour voir l'effet en direct. La taille du texte et le thème sont visibles d'emblée, tous les autres réglages restent sous « Plus de réglages ».
- **Dock sur téléphone** : trois zones sous le pouce. « Carnet » à gauche réunit signets, notes, favoris et historique ; « Rechercher » au centre, entre les flèches du chapitre précédent et suivant ; « Aa Texte » à droite. Le dock s'efface quand tu descends dans le texte et revient dès que tu remontes, ou en fin de chapitre.

### Corrigé

- **Favoris, reprise de lecture et historique** : ils sont de nouveau conservés quand tu recharges la page ou reviens plus tard, même sans compte. L'accueil propose bien le dernier chapitre lu, et ajouter un favori n'efface plus les précédents.
- **Synchronisation** : un signet, un surlignage ou une note supprimés sur un appareil ne réapparaissent plus depuis un autre.

## [0.12.0] : 2026-12-29

### Ajouté

- **Hanoukka** : pendant la fête de la Dédicace, le logo laisse place à la ménorah du Temple, posée au sol, avec ses sept lampes allumées et leur halo chaud. Un clic y verse l'huile : une goutte tombe dans chaque lampe, du centre vers l'extérieur, et chaque flamme se ravive en la recevant. L'icône d'info explique la fête et propose les versets liés.

## [0.11.1] : 2026-12-29

### Modifié

- **Bible du dimanche** : le livre ouvert est maintenant dessiné en perspective. Ses pages s'illuminent comme une source de lumière, d'où monte un faisceau doux dont l'intensité varie, traversé de fines poussières. Le signet se balance comme un pendule, et s'agite quand un clic fait défiler les pages.

## [0.11.0] : 2026-12-29

### Ajouté

- **Logo d'occasion** : certains jours, le logo du lecteur et de l'accueil laisse place à une illustration animée. Chaque dimanche, une Bible ouverte flotte doucement et tourne ses pages ; un clic en fait défiler toute une liasse. Pendant Pessah, c'est le buisson ardent : ses flammes se penchent vers ta souris, et un clic les embrase. L'icône d'info, en coin, explique l'occasion et propose les versets liés. Les illustrations restent immobiles en mode focus et si tu as choisi de réduire les animations.

## [0.10.0] : 2026-12-06

### Modifié

- **Icône des notes** : les notes ont désormais une seule icône, un carnet avec un crayon, partout dans le lecteur : action « Noter » d'un verset, repère des versets annotés, éditeur et lecture d'une note, panneau « Mes notes », menu et sélecteur de passages. Le crayon seul reste réservé aux versets révisés.

## [0.9.1] : 2026-12-06

### Corrigé

- **Numéro de version** : le numéro affiché dans le pied de page et la page Nouveautés correspond toujours à la dernière version publiée, y compris sur les préversions du site.

## [0.9.0] : 2026-12-06

### Ajouté

- **Versets révisés pendant la lecture** : dans la Bible de Yéhoshoua ha Mashiah, une petite icône crayon signale les versets dont le texte a été révisé ces 30 derniers jours. Un toucher affiche l'avant/après du verset, avec la date de la mise à jour et un lien vers toutes les révisions du texte. Les simples retouches de ponctuation ne sont pas signalées. Le réglage « Versets révisés » (Toujours, Sélection, Jamais) se trouve dans les réglages de lecture.

## [0.8.0] : 2026-12-06

### Ajouté

- **Révisions du texte** : une nouvelle page liste, mise à jour par mise à jour, les versets de la Bible de Yéhoshoua ha Mashiah dont le texte a été révisé par ses traducteurs. Pour chaque verset, on voit ce qui a été retiré et ce qui a été ajouté, et un lien ouvre le verset dans le lecteur. Les retouches de ponctuation peuvent être masquées. Accessible depuis le pied de page et la page Nouveautés.
- **Sélecteur de passages** : on voit d'un coup d'œil ce que contient chaque chapitre. Les numéros des chapitres disposant de l'audio s'affichent en couleur, de petits points montrent les couleurs des versets surlignés, une icône signale les chapitres où tu as écrit une note, et un signet, à la couleur de son groupe, ceux où tu as placé des signets (dans la version active). Les livres contenant des surlignages, des notes ou des signets portent aussi ces repères dans la liste, et une légende rappelle leur signification. Valable dans le sélecteur du lecteur comme dans le lanceur de l'accueil.

### Modifié

- **Synchronisation** : être connecté suffit désormais pour que tes favoris, signets, surlignages, notes et ta position de lecture se synchronisent entre tes appareils. Plus besoin de ressaisir ton mot de passe ou un code pour la « déverrouiller » : elle ne se met plus en pause sans prévenir. La page Compte indique quand la dernière synchronisation a eu lieu, ou combien de modifications attendent une connexion. Tu peux toujours la mettre en pause depuis cette page.
- **Mot de passe oublié** : un lien de réinitialisation reçu par e-mail suffit pour tout retrouver ; tes données synchronisées ne sont plus perdues.
- **Anciennes données synchronisées** : elles sont transférées automatiquement à ta prochaine connexion. Si ce n'est pas possible sur un appareil, la page Compte propose de les récupérer avec ton mot de passe (ou ton ancienne clé de récupération).
- **Confidentialité** : la page explique désormais que les données synchronisées sont enregistrées sur notre serveur, associées à ton compte, sans chiffrement de bout en bout, et que nous nous engageons à ne pas les consulter.

### Retiré

- **Clé de récupération** : elle n'est plus générée ni envoyée par e-mail, et n'est plus demandée. L'option « se souvenir de cet appareil » disparaît aussi, devenue inutile.

### Corrigé

- **Connexion sur un appareil déjà utilisé** : les favoris, signets, notes et surlignages créés sur cet appareil avant de te connecter sont désormais conservés et ajoutés à ceux de ton compte, au lieu d'être remplacés.
- **Surlignages, notes et signets** : sans compte connecté, ils sont désormais bien conservés après un rechargement de la page ; auparavant, ils disparaissaient à chaque visite.
- **Quiz des chapitres** : après avoir validé, les choix restent affichés et la correction est explicite. Ta réponse est marquée « Ta réponse », en vert si elle est juste et en rouge sinon, et la bonne réponse est signalée. Pour les questions à plusieurs réponses, les bonnes réponses non cochées apparaissent comme « Oubliée ». Pour les questions d'ordre, chaque position est corrigée et l'ordre correct est rappelé. Un bandeau « Bonne réponse ! » ou « Raté » s'affiche aussitôt, et le choix sélectionné est plus visible avant de valider.
- **Quiz de Matthieu 5** : l'explication de la question sur les béatitudes cite désormais les versets correspondant aux bonnes réponses (pauvres d'esprit, doux d'esprit, pacificateurs) et précise d'où vient « humble de cœur » (Matthieu 11:29).
- **Sélecteur de passages** : Malachie compte désormais 3 chapitres et Joël 4, conformément à la numérotation hébraïque de la BYM. Le chapitre 4 de Malachie, qui n'existe pas, n'est plus proposé ; le chapitre 4 de Joël est maintenant accessible.

## [0.7.0] : 2026-09-04

### Ajouté

- **Analyse grammaticale des mots originaux** : chaque mot grec ou hébreu affiche désormais son analyse morphologique (temps, voix, mode, personne) dans la fiche Strong. Par exemple, « aimeras » est identifié comme futur actif indicatif, « dit » comme aoriste second actif indicatif. Quand un même mot porte deux analyses distinctes, les deux lectures sont présentées (ex. : « appela » — inaccompli ou accompli).
- **Dictionnaire grec LSJ** : une section repliable « Détail (LSJ) » dans la fiche Strong propose la définition complète du Liddell-Scott-Jones pour chaque mot grec, avec attribution CC BY 4.0. Les crochets éditoriaux sont convertis en symboles ⟨⟩ lisibles.

## [0.6.3] : 2026-09-01

### Corrigé

- **Sélecteur de passages** : la colonne des livres est élargie pour que les noms longs comme « 1 Thessaloniciens » s'affichent entièrement, sans troncature.

## [0.6.2] : 2026-09-01

### Modifié

- **Sélecteur de passages** : les livres sont désormais regroupés selon la tradition hébraïque — Torah, Nevi'im (Prophètes), Ketouvim (Écrits) — suivis du Testament de Yéhoshoua, en remplacement des groupes Ancien/Nouveau Testament. Valable dans le sélecteur du lecteur comme dans le lanceur de l'accueil.

## [0.6.1] : 2026-09-01

### Corrigé

- **Recherche rapide (⌘K)** : taper « 2 pi » ou « 1 co » propose désormais directement le bon livre numéroté (2 Pierre, 1 Corinthiens) au lieu d'afficher la liste de tous les livres commençant par ce chiffre.

### Modifié

- **Avatars du compte unifiés** : les avatars sont désormais tous des identicons (motifs symétriques en miroir) avec une grille fine fixe. Le sélecteur d'avatar ne propose plus plusieurs styles d'image mais cinq harmonies de couleurs : monochromatique, complémentaire, analogue, complémentaire scindée et analogue accentuée.

## [0.6.0] : 2026-09-01

### Ajouté

- **Historique de navigation enrichi** : l'historique conserve désormais 100 passages (au lieu de 25) et se souvient de tous les versets consultés dans un même chapitre, sans perdre les précédents.
- **Confirmation avant effacement de l'historique** : un dialogue demande validation avant de vider l'historique, depuis le panneau comme depuis la recherche rapide (⌘K).
- **Historique inclus dans la sauvegarde** : l'export de vos données embarque désormais l'historique de navigation ; la restauration fusionne les passages sans écraser les plus récents.

### Corrigé

- **Panneau Historique** : le bouton « Effacer » est déplacé en bas du panneau, à distance de la croix de fermeture, pour éviter les clics accidentels.
- **Historique préservé en cas de stockage saturé** : si la mémoire du navigateur est pleine, l'historique est réduit à ses passages les plus récents au lieu d'être silencieusement perdu au rechargement.

## [0.5.4] : 2026-08-26

### Ajouté

- **Recherche de verset par URL** : un lien de la forme `…/search?p=Mc+1:7` retrouve un passage à partir d'une référence libre (notation `livre chapitre:verset`) et redirige vers le lecteur ; si la référence ne résout pas, une page de recherche avec suggestions est affichée.

### Modifié

- **Avatars du compte** : les avatars sont désormais générés par un service dédié proposant six nouvelles variantes (Dégradé, Géométrique, Aléatoire, Icône, Vague, Dev), en remplacement des anciens identicons et avatars géométriques.

## [0.5.3] : 2026-08-25

### Ajouté

- **Lecture audio des versets** : bouton de lecture par verset avec mode de visibilité configurable (toujours, au survol de la sélection, jamais).
- **Indicateur de chapitres audio** : petit point coloré ou icône volume sur les chapitres disponibles en audio dans le sélecteur.

### Modifié

- **Animations d'apparition** : les versets apparaissent désormais avec un léger délai entre chacun pour une lecture fluide.

## [0.5.2] : 2026-08-24

### Ajouté

- **Panneau Strong — mots originaux sans correspondance** : cliquer sur un mot du texte original qui n'a pas de correspondance dans la traduction affiche désormais sa définition Strong (translittération, lemme, type grammatical, définition, origine, bouton concordance).

## [0.5.1] : 2026-08-15

### Corrigé

- **Texte original** : la phrase grecque ou hébraïque apparaît désormais réellement à l'activation du bouton ; un message explicite remplace le silence en cas d'indisponibilité.

## [0.5.0] : 2026-08-15

### Modifié

- **Texte original** : le panneau Strong affiche désormais la phrase source complète dans son ordre grec ou hébreu, y compris les mots sans correspondance dans la traduction.

## [0.4.3] : 2026-08-15

### Corrigé

- **Panneau Strong** : un mot original ou une concordance aux données incomplètes ne bloque plus l'affichage des autres mots Strong.

## [0.4.2] : 2026-08-15

### Modifié

- **Texte original interlinéaire** : les mots originaux et leurs traductions sont désormais alignés sur deux axes horizontaux réguliers.

## [0.4.1] : 2026-08-15

### Corrigé

- **Fiches Strong** : leur contenu et leurs occurrences se chargent de nouveau correctement.

## [0.4.0] : 2026-08-15

### Ajouté

- **E-mail de bienvenue** : un message de bienvenue vous est désormais envoyé à la création de votre compte, avec un raccourci pour reprendre la lecture.
- **Texte original interlinéaire** : un bouton dans le panneau Strong affiche le lemme ou la translittération au-dessus de chaque mot traduit, avec une sélection synchronisée et un réglage mémorisé.

### Modifié

- **E-mails transactionnels repensés** : les messages de vérification d'adresse, de réinitialisation de mot de passe, de lien de connexion et de clé de récupération adoptent un nouveau design aux couleurs de ShemaProject, avec le logo de l'app et des titres en DM Sans, qui s'adapte au thème clair ou sombre de votre application de messagerie.

## [0.3.1] : 2026-08-12

### Corrigé

- **Page « Nouveautés »** : la page ne montre plus que les changements visibles par l'utilisateur. Elle n'affichait jusqu'ici des détails d'implémentation et présentait à tort une refonte « en cours » alors qu'aucune évolution n'était engagée ; le bandeau trompeur disparaît quand aucune nouveauté n'est en cours.

## [0.3.0] : 2026-08-12

### Ajouté

- **Note rapide depuis la sélection** : l'action « note » a sa propre icône dans la bulle d'action d'un verset ; un clic ouvre directement l'éditeur de note, sans passer par le sous-menu.
- **Fiches Strong enrichies** : le détail d'un mot original affiche sa phonétique, son type grammatical et son origine, avec des liens cliquables vers les mots liés.
- **Page dédiée par mot Strong** : un clic ouvre une page complète (lexique + toutes les occurrences du mot dans la Bible, chargement progressif, retour au lecteur).
- **Déverrouillage par mot de passe** : la synchronisation peut être protégée par un mot de passe, en plus de la clé de récupération. À l'inscription, une clé de récupération vous est envoyée par e-mail pour ne jamais perdre l'accès à vos données. Option « se souvenir de cet appareil » pour un déverrouillage automatique pendant 30 jours.
- **Historique de navigation synchronisé** : vos passages et recherches récents se retrouvent sur tous vos appareils.

### Modifié

- **Bouton de connexion** mis en avant dans le menu Apparence quand vous n'êtes pas connecté.
- **Dock de lecture** : espacement vertical réduit.

### Corrigé

- **Affichage du type grammatical** : certaines fiches Strong affichaient du code HTML brut ; le texte est désormais propre et les liens cliquables.
- **Retour depuis une fiche Strong** : après consultation d'un mot, revenir au lecteur ne perdait plus votre sélection — elle est restaurée.
- **Synchronisation entre appareils** : certaines données migrées n'apparaissaient pas sur un second appareil ; corrigé.
- **Connexion et e-mails** : les liens de connexion et de vérification fonctionnent désormais sur le domaine de production.
- **Bouton « Charger plus »** : dans la liste des occurrences d'un mot, le bouton n'était plus visible ; corrigé.

## [0.2.0] : 2026-08-09

### Ajouté

- **Refonte complète de l'application** : interface entièrement repensée, plus rapide et plus lisible. La lecture continue, la concordance Strong, la vue parallèle, les notes, les surlignages, les favoris, les signets, la recherche par référence (⌘K), les renvois bibliques, le partage, le mode focus et le quiz de chapitre retrouvent leur place dans cette nouvelle interface.
- **Compte et synchronisation (facultatif)** : retrouvez vos favoris, signets, notes, surlignages et position de lecture sur tous vos appareils. Compte optionnel — la lecture reste accessible sans compte. Aucune métrique, aucun score. Vos données synchronisées sont chiffrées sur votre appareil avant tout envoi.
- **Écran d'accueil** : reprenez la lecture, retrouvez vos passages récents et lancez un passage directement.
- **Page « Compte & données »** : gérez e-mail, synchronisation, export, suppression et déconnexion sur une page dédiée.
- **Connexion par e-mail ou mot de passe** : créez votre compte via un lien magique envoyé par e-mail ou via un mot de passe ; réinitialisation du mot de passe oublié et vérification de l'adresse e-mail.
- **Avatar** : un avatar généré automatiquement (jamais depuis votre e-mail) remplace l'icône de réglages quand vous êtes connecté ; choix du style dans le menu Apparence.

### Corrigé

- **Fichiers statiques et sitemap** : les assets statiques et le sitemap sont désormais correctement servis (certains renvoyaient une page d'erreur par défaut).

## [0.1.12] : 2026-07-30

### Modifié

- **Quiz — validation** : après avoir cliqué « Valider », les choix et le bouton disparaissent pour laisser la place à l'explication (transition 600 ms).
- **Quiz — choix** : style affiné (arrondi `rounded-xl`, léger zoom au survol, fond coloré sur sélection).
- **Changelog** : entrées détaillées ajoutées pour les versions v0.1.0 à v0.1.11 ; titres en gras pour v0.1.0.

## [0.1.11] : 2026-07-30

### Ajouté

- **Carte Question/Réponse (morph)** : animation fluide entre état replié et développé, icône qui grandit, label qui change.
- **Bouton retour (quiz)** : icône `arrow-turn-backward`, positionné en absolu en haut à droite.

## [0.1.10] : 2026-07-30

### Modifié

- **Carte Question/Réponse** : design inline (pas de popup), icône à droite, carte empilée pour les questions multiples.

## [0.1.9] : 2026-07-30

### Modifié

- **Renommage** : « Quiz » devient « Question/Réponse » dans toute l'interface.
- **Bouton quiz retiré du dock et de la barre supérieure** : le toggle est déplacé dans le menu Apparence (engrenage).

## [0.1.8] : 2026-07-30

### Modifié

- **Bouton raccourcis clavier retiré de la barre supérieure** : déplacé dans le menu Apparence (engrenage).

## [0.1.7] : 2026-07-30

### Modifié

- **Bouton raccourcis clavier retiré du dock** : déplacé dans le panneau Réglages de lecture.

## [0.1.6] : 2026-07-30

### Ajouté

- **Boutons Quiz et raccourcis clavier** : ajoutés dans la barre supérieure (côté droit).

## [0.1.5] : 2026-07-30

### Ajouté

- **Quiz popup** : questions bibliques interactives sur l'en-tête du chapitre, toggle dans les réglages, 3 questions exemples.

## [0.1.4] : 2026-07-30

### Ajouté

- **Visualiseur de notes (lecture seule)** : cliquer l'icône note ouvre un visualiseur au lieu de l'éditeur. Le bouton « Modifier » bascule vers l'éditeur complet.

## [0.1.3] : 2026-07-30

### Modifié

- **Séparateur de version** : le parser du changelog accepte maintenant le deux-points (`:`) en plus du tiret long (`—`).

## [0.1.2] : 2026-07-29

### Modifié

- **Footer redesigné** : liens info à gauche, signalement à droite ; copyright à gauche, version à droite.
- **Dock raccourci** : le bouton raccourcis clavier est retiré du dock (déplacé dans les réglages).

## [0.1.1] : 2026-07-29

### Ajouté

- **Signalement de problème** : lien « Signaler un problème » dans le footer (mailto:bug@shemaproject.org, pré-rempli avec version, URL et navigateur).
- **Version affichée** : la version de l'app est visible dans le footer et les crédits de lecture, sous forme de bouton cliquable menant au changelog.
- **Page Changelog** : `/nouveautes` liste les changements par version.

## [0.1.0] : 2026-07-28

### Ajouté

- **Première version publique** du lecteur ShemaProject : lecture de la Bible de Yéhoshoua ha Mashiah (BYM), Darby et Louis Segond 1910, avec outils d'étude intégrés.
- **Lecture continue** avec réglages typographiques (police, taille, interligne, colonnes, thème clair/sombre).
- **Concordance Strong** : exploration des mots originaux (hébreu, grec) depuis chaque verset BYM.
- **Vue parallèle** : comparaison de deux versions côte à côte.
- **Notes & surlignages** : annotations personnelles multi-versets, surlignage en couleur, stockage local.
- **Favoris & signets** : versets favoris, groupes de signets thématiques, reprise automatique de la lecture.
- **Recherche par référence** : raccourci ⌘K (Ctrl+K).
- **Renvois bibliques** : liens contextuels vers d'autres passages (données openbible.info, licence CC-BY).
- **Partage** : copie avec référence, vignette OG dynamique.
- **Mode focus** : lecture immersive, tout le chrome disparaît.
- **Données 100 % locales** : aucun compte, aucun traceur.
