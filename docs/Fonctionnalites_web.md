# Module web : administration et modération

Application Vue 3 + TypeScript (`web/`), réservée aux rôles `admin` et `moderateur`. Les identifiants (MOD-01, ADM-02...) renvoient à `Fonctionnalites.md`.

## 1. Accès

| Rôle | Pages accessibles |
|---|---|
| `moderateur` | Tableau de bord, annonces, signalements |
| `admin` | Toutes les pages, y compris utilisateurs et catalogue |

- Il n'y a **pas d'inscription** sur le web : les comptes sont créés par un administrateur, qui leur attribue ensuite le rôle.
- Le garde de route (`router/index.ts`) renvoie vers `/connexion` toute personne sans rôle `admin` ou `moderateur`. Il sert au confort d'affichage : la vraie protection est dans les règles RLS.
- Un modérateur ne voit pas la page « Utilisateurs » ni « Catalogue » : la base lui refuse l'accès aux rôles et la modification des référentiels.

## 2. Pages

### Connexion (`LoginView.vue`) : AUT-02, AUT-03

- Champs : e-mail, mot de passe.
- Erreurs à afficher en français : identifiants incorrects, compte sans droits d'administration.
- Après connexion, redirection vers le tableau de bord.
- Terminé quand : un admin ou un modérateur entre, un consommateur est refusé avec un message clair.

### Tableau de bord (`DashboardView.vue`) : ADM-01

| Indicateur | Source |
|---|---|
| Annonces actives | `listings` avec `statut = 'active'` et non expirées |
| Annonces ajoutées cette semaine | `listings.created_at` |
| Signalements ouverts | `reports` avec `statut = 'ouvert'` |
| Nouveaux inscrits cette semaine | `profiles.created_at` |
| Producteurs et commerçants | `user_roles` (admin uniquement) |

- Chaque indicateur est cliquable et mène à la page concernée, avec le bon filtre.
- Terminé quand : les chiffres correspondent à ce qu'affiche le Table Editor de Supabase.

### Modération des annonces (`ListingsModerationView.vue`) : MOD-01, MOD-02, MOD-04

- Liste paginée : titre, produit, prix, quantité, vendeur, commune, statut, dates, nombre de signalements.
- Filtres : statut (`active`, `vendue`, `retiree`), expirée ou non, produit, région, recherche par texte.
- Détail d'une annonce : photos, description, profil du vendeur, historique des signalements, téléphone du vendeur (même masqué au public).
- Actions :
  - **Retirer** : passe le statut à `retiree` (après confirmation).
  - **Réactiver** : repasse à `active`. Si l'annonce a expiré, demander confirmation et prolonger sa visibilité de 14 jours.
- Règle : le vendeur ne peut plus toucher à une annonce retirée.
- Terminé quand : une annonce retirée disparaît de l'application mobile, et le vendeur ne peut plus la modifier.

### Signalements (`ReportsView.vue`) : MOD-03

- Liste : annonce, motif, auteur du signalement, date, statut. Les signalements `ouvert` s'affichent en premier.
- Action sur chaque signalement :
  - **Traité** : l'annonce a été corrigée ou retirée ;
  - **Rejeté** : le signalement n'est pas fondé.
- Lien direct vers l'annonce concernée, pour la retirer sans changer de page.
- Phase 2 : champ « motif du retrait », transmis au vendeur (MOD-05).
- Terminé quand : un signalement change de statut et quitte la liste des ouverts.

### Utilisateurs (`UsersManagementView.vue`) : ADM-02, PRO-06 (admin)

- Liste : nom, commune, rôles, mention « vérifié », date d'inscription, nombre d'annonces.
- Actions :
  - ajouter ou retirer un rôle, dont `moderateur` et `admin` ;
  - vérifier ou retirer la vérification d'un profil (appel de la fonction `verifier_profil`).
- Limite connue : l'e-mail n'est pas dans la table `profiles`, donc il n'apparaît pas dans la liste. L'afficher demanderait une Edge Function, à prévoir plus tard.
- Plus tard : suspendre un utilisateur (MOD-06), qui demandera une nouvelle colonne en base.
- Terminé quand : un admin donne le rôle `moderateur` à un compte, et ce compte accède ensuite à l'administration.

### Catalogue (`ProductsCatalogView.vue`) : ADM-03, ADM-04 (admin)

- Quatre onglets : produits, catégories, régions, communes.
- Actions : ajouter, renommer, supprimer.
- Un produit a une catégorie et une unité par défaut ; une commune appartient à une région.
- Règle : on ne peut pas supprimer un élément déjà utilisé par des annonces (la base refuse) ; l'interface l'explique en clair.
- Terminé quand : un produit ajouté ici apparaît dans le formulaire de publication du mobile.

### Statistiques (Phase 2) : ADM-05

- Prix moyen, minimum et maximum par produit et par région (vue `price_stats`).
- Évolution du nombre d'annonces et d'inscrits.

## 3. Éléments communs

| Fichier | Rôle |
|---|---|
| `Navbar.vue` | En-tête : nom de l'application, utilisateur connecté, déconnexion |
| `Sidebar.vue` | Menu, ne montre que les pages autorisées pour le rôle |
| `StatusBadge.vue` | Pastille de statut (`active`, `vendue`, `retiree`, `ouvert`...) |

## 4. Services (`web/src/services/`)

| Fichier | Contenu |
|---|---|
| `listingsService.ts` | Lister, filtrer, retirer, réactiver |
| `reportsService.ts` | Lister, changer le statut |
| `usersService.ts` | Lister les profils, gérer les rôles, vérifier un profil |
| `productsService.ts` | CRUD produits, catégories, régions, communes |
| `statsService.ts` | Compteurs du tableau de bord, vue `price_stats` |

## 5. Règles transversales

- Toute action destructive (retirer, supprimer, retirer un rôle) demande une confirmation.
- Les listes sont paginées (20 lignes par page).
- Chaque appel affiche un état de chargement et un message d'erreur lisible.
- Un modérateur ne doit jamais voir d'actions que la base lui refuserait.
