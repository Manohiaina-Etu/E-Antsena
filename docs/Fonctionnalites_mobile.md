# Module mobile : producteurs, commerçants et consommateurs

Application Ionic + Vue 3 + Capacitor (`mobile/`). Les identifiants (ANN-01, REC-02...) renvoient à `Fonctionnalites.md`.

## 1. Navigation

- Barre d'onglets : **Accueil**, **Recherche**, **Publier**, **Favoris**, **Profil**.
- Pages hors onglets : connexion et inscription, fiche d'annonce, modification d'une annonce, mes annonces.
- Sans compte, un visiteur peut consulter l'accueil, la recherche et les fiches. Publier, mettre en favori, signaler et voir un téléphone demandent une connexion : l'application propose alors de se connecter, puis revient à l'écran précédent.

## 2. Pages

### Connexion et inscription (`AuthPage.vue`) : AUT-01, AUT-02

- Deux modes sur la même page : « Se connecter » et « Créer un compte ».
- Inscription : nom, e-mail, mot de passe (8 caractères minimum), confirmation du mot de passe.
- Le profil et le rôle `consommateur` sont créés automatiquement par la base.
- Messages d'erreur en français : e-mail déjà utilisé, mot de passe trop court, identifiants incorrects, connexion impossible.
- Selon le réglage Supabase « Confirm email », un message demande de confirmer l'adresse avant de se connecter.
- Terminé quand : on crée un compte, on se déconnecte, on se reconnecte, et la session reste ouverte après relance de l'application.

### Accueil (`HomePage.vue`) : REC-01

- Annonces récentes, d'abord celles de la région de l'utilisateur s'il l'a renseignée.
- Carte d'annonce (`ListingCard.vue`) : photo, produit, prix et unité, quantité, commune, ancienneté.
- Défilement infini par lots de 20.
- États à gérer : chargement, aucune annonce, erreur réseau avec bouton « Réessayer ».

### Recherche (`SearchPage.vue`) : REC-02, REC-03, REC-04

- Champ de texte sur le nom du produit.
- Filtres (`RegionFilter.vue`) : catégorie, région, puis commune de cette région.
- Tri : plus récentes, prix croissant, prix décroissant.
- Seules les annonces `active` et non expirées sont affichées.
- Terminé quand : chercher « carotte » dans la région Vakinankaratra ne renvoie que des carottes de cette région.

### Fiche d'une annonce (`ListingDetailPage.vue`) : REC-05, CON-01, CON-02, SIG-01, FAV-01

- Photos (défilement), titre, prix en ariary par unité, quantité, commune et région, description, date de disponibilité, date d'expiration.
- Vendeur : nom, mention « vérifié » si applicable.
- Contact :
  - téléphone visible et utilisateur connecté : boutons **Appeler** et **WhatsApp** ;
  - téléphone masqué : message « Le vendeur n'a pas partagé son numéro » ;
  - non connecté : invitation à se connecter.
- Actions : mettre en favori (Phase 2), signaler.
- Signalement : choix d'un motif (annonce incorrecte, prix trompeur, produit indisponible, fraude, autre) et commentaire facultatif. Un utilisateur ne peut signaler la même annonce qu'une fois.
- Phase 2 : prix moyen de la région à côté du prix de l'annonce (PRX-02).

### Publier (`CreateListingPage.vue`) : ANN-01, ANN-02

Réservé aux utilisateurs ayant le rôle `producteur` ou `commercant`. Sinon, la page propose d'activer ce rôle dans le profil.

| Champ | Règle |
|---|---|
| Produit | Liste du catalogue, obligatoire |
| Titre | Obligatoire, proposé automatiquement à partir du produit |
| Description | Facultative |
| Prix | Nombre supérieur à 0, en ariary par unité |
| Quantité | Nombre supérieur à 0 |
| Unité | Proposée selon le produit (kg, litre...), modifiable |
| Région et commune | Obligatoires, préremplies avec celles du profil |
| Disponible à partir du | Date, aujourd'hui par défaut |
| Durée de l'annonce | 7, 14 ou 30 jours (14 par défaut) |
| Photos | 1 à 5 (`PhotoUploader.vue`) |

- Les photos sont réduites avant l'envoi (environ 1 280 px de large, quelques centaines de Ko), pour économiser les données mobiles et le stockage.
- Elles sont envoyées dans le bucket `photos`, dans le dossier de l'utilisateur.
- Si l'envoi d'une photo échoue, l'annonce n'est pas perdue : l'utilisateur peut réessayer.
- Terminé quand : l'annonce publiée apparaît dans l'accueil et la recherche, avec ses photos.

### Mes annonces (`MyListingsPage.vue`) : ANN-08, ANN-04, ANN-05, ANN-06

- Toutes les annonces de l'utilisateur, avec un statut visible : active, vendue, expirée, retirée.
- Actions : modifier, marquer « vendue », renouveler (repousse la date d'expiration), supprimer après confirmation.
- Une annonce retirée par la modération n'a plus d'action possible et affiche « Retirée par la modération ».
- Un avertissement apparaît sur les annonces qui expirent dans moins de 3 jours.

### Modifier une annonce (`EditListingPage.vue`) : ANN-03

- Même formulaire que la publication, prérempli.
- Ajout et suppression de photos.
- Impossible si l'annonce est retirée.

### Favoris (`FavoritesPage.vue`) : FAV-02 (Phase 2)

- Liste des annonces mises en favori.
- Une annonce vendue, expirée ou retirée est signalée comme telle, ou disparaît de la liste.

### Profil (`ProfilePage.vue`) : PRO-01, PRO-02, PRO-03

- Nom, région et commune.
- Rôles : interrupteurs « Je suis producteur » et « Je suis commerçant ».
- Téléphone et interrupteur « Rendre mon numéro visible aux acheteurs connectés ».
- Accès à « Mes annonces », mention « profil vérifié » en lecture seule, déconnexion.
- Phase 2 : photo de profil, langue de l'interface.

## 3. Services (`mobile/src/services/`)

| Fichier | Contenu | Priorité |
|---|---|---|
| `profileService.ts` | Profil, rôles, téléphone et visibilité | MVP |
| `listingsService.ts` | Recherche, publication, modification, statut, renouvellement | MVP |
| `storageService.ts` | Compression et envoi des photos | MVP |
| `reportsService.ts` | Signalement d'une annonce | MVP |
| `priceStatsService.ts` | Lecture de la vue `price_stats` | Phase 2 |
| `favoritesService.ts` | Ajout, retrait, liste des favoris | Phase 2 |
| `notificationsService.ts` | Abonnements et jetons d'appareil | Phase 2 |

## 4. Règles transversales

- Interface pensée pour une connexion lente : photos réduites, listes paginées, chargement progressif des images.
- Textes en français pour le MVP, écrits de façon à pouvoir ajouter le malgache (Phase 2).
- Chaque écran gère trois états : chargement, vide, erreur.
- Les prix sont toujours affichés avec l'unité et la date de l'annonce.
- Les actions réservées (publier, favoris, signaler, voir un téléphone) renvoient vers la connexion si l'utilisateur n'est pas connecté.
- Les règles d'accès réelles sont dans la base (RLS) : l'interface les reflète mais ne les remplace pas.

## 5. Ordre de réalisation conseillé

1. Connexion et inscription, session persistante.
2. Profil : nom, commune, rôles, téléphone.
3. Publier une annonce avec photos.
4. Accueil, recherche et fiche d'annonce.
5. Mes annonces : modifier, vendue, renouveler, supprimer.
6. Contact et signalement.
7. Phase 2 : favoris, prix moyens, notifications, malgache.
