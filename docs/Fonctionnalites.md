# E-Antsena : fonctionnalités (vue d'ensemble)

Ce document liste **toutes** les fonctionnalités du projet, avec un identifiant, le module concerné et la priorité. Le détail de chaque module se trouve dans :

- `Fonctionnalites_web.md` : administration et modération ;
- `Fonctionnalites_mobile.md` : application pour producteurs, commerçants et consommateurs.

Les droits de chaque rôle sont décrits dans `roles-et-authentification.md`, le contexte dans `Theme.md`.

## 1. Légende

| Priorité | Sens |
|---|---|
| **MVP** | Nécessaire pour une première version utilisable |
| **Phase 2** | Prévue juste après le MVP |
| **Plus tard** | Idée à garder, sans échéance |

| Module | Sens |
|---|---|
| **Mobile** | Application Ionic + Vue (`mobile/`) |
| **Web** | Administration (`web/`) |
| **Base** | Géré par Supabase (règles, triggers, fonctions), sans écran |

## 2. Fonctionnalités

### Authentification

| ID | Fonctionnalité | Module | Priorité |
|---|---|---|---|
| AUT-01 | Créer un compte (nom, e-mail, mot de passe) | Mobile | MVP |
| AUT-02 | Se connecter et se déconnecter | Mobile, Web | MVP |
| AUT-03 | Réserver l'administration web aux rôles `admin` et `moderateur` | Web | MVP |
| AUT-04 | Réinitialiser son mot de passe par e-mail | Mobile, Web | Phase 2 |
| AUT-05 | Se connecter par numéro de téléphone (SMS, payant) | Mobile | Plus tard |

### Profil

| ID | Fonctionnalité | Module | Priorité |
|---|---|---|---|
| PRO-01 | Modifier son nom et sa commune | Mobile | MVP |
| PRO-02 | Activer ou retirer les rôles `producteur` et `commercant` | Mobile | MVP |
| PRO-03 | Enregistrer son téléphone et choisir s'il est visible | Mobile | MVP |
| PRO-04 | Ajouter une photo de profil | Mobile | Phase 2 |
| PRO-05 | Afficher la mention « profil vérifié » | Mobile | MVP |
| PRO-06 | Vérifier ou retirer la vérification d'un profil | Web | MVP |

### Annonces

| ID | Fonctionnalité | Module | Priorité |
|---|---|---|---|
| ANN-01 | Publier une annonce (produit, prix, quantité, unité, commune, date de disponibilité) | Mobile | MVP |
| ANN-02 | Ajouter des photos, compressées avant l'envoi | Mobile | MVP |
| ANN-03 | Modifier une annonce | Mobile | MVP |
| ANN-04 | Marquer une annonce « vendue » | Mobile | MVP |
| ANN-05 | Supprimer une annonce | Mobile | MVP |
| ANN-06 | Renouveler une annonce prête à expirer | Mobile | MVP |
| ANN-07 | Faire expirer les annonces après la durée choisie (14 jours par défaut) | Base | MVP |
| ANN-08 | Lister ses propres annonces avec leur statut | Mobile | MVP |
| ANN-09 | Localiser l'annonce avec un point GPS | Mobile | Plus tard |

### Recherche et consultation

| ID | Fonctionnalité | Module | Priorité |
|---|---|---|---|
| REC-01 | Fil des annonces récentes | Mobile | MVP |
| REC-02 | Recherche par nom de produit | Mobile | MVP |
| REC-03 | Filtres par catégorie, région et commune | Mobile | MVP |
| REC-04 | Tri par date ou par prix | Mobile | MVP |
| REC-05 | Fiche détaillée d'une annonce (photos, prix, quantité, vendeur, dates) | Mobile | MVP |
| REC-06 | Annonces proches de l'utilisateur (géolocalisation) | Mobile | Plus tard |

### Contact

| ID | Fonctionnalité | Module | Priorité |
|---|---|---|---|
| CON-01 | Afficher le téléphone du vendeur si celui-ci l'a rendu visible | Mobile | MVP |
| CON-02 | Appeler ou écrire par WhatsApp depuis la fiche | Mobile | MVP |
| CON-03 | Messagerie interne | Mobile | Plus tard |

### Favoris

| ID | Fonctionnalité | Module | Priorité |
|---|---|---|---|
| FAV-01 | Ajouter ou retirer une annonce des favoris | Mobile | Phase 2 |
| FAV-02 | Consulter la liste de ses favoris | Mobile | Phase 2 |

### Signalement et modération

| ID | Fonctionnalité | Module | Priorité |
|---|---|---|---|
| SIG-01 | Signaler une annonce avec un motif | Mobile | MVP |
| MOD-01 | Lister les annonces, tous statuts confondus, avec filtres | Web | MVP |
| MOD-02 | Retirer une annonce, ou la réactiver | Web | MVP |
| MOD-03 | Lister les signalements et les traiter (`ouvert`, `traite`, `rejete`) | Web | MVP |
| MOD-04 | Consulter le téléphone d'un vendeur, même masqué | Web | MVP |
| MOD-05 | Enregistrer le motif d'un retrait | Web | Phase 2 |
| MOD-06 | Suspendre un utilisateur | Web | Plus tard |

### Administration

| ID | Fonctionnalité | Module | Priorité |
|---|---|---|---|
| ADM-01 | Tableau de bord (annonces actives, signalements ouverts, nouveaux inscrits) | Web | MVP |
| ADM-02 | Lister les utilisateurs et gérer leurs rôles | Web | MVP |
| ADM-03 | Gérer les produits et les catégories | Web | MVP |
| ADM-04 | Gérer les régions et les communes | Web | MVP |
| ADM-05 | Statistiques de prix et d'activité | Web | Phase 2 |
| ADM-06 | Statistiques pour coopératives et autorités locales | Web | Plus tard |

### Prix, notifications et idées futures

| ID | Fonctionnalité | Module | Priorité |
|---|---|---|---|
| PRX-01 | Consulter les prix moyens, minimum et maximum par produit et par région | Mobile | Phase 2 |
| PRX-02 | Comparer le prix d'une annonce à la moyenne de sa région | Mobile | Phase 2 |
| PRX-03 | Alertes de prix personnalisées | Mobile | Plus tard |
| NOT-01 | S'abonner aux nouvelles offres d'un produit | Mobile | Phase 2 |
| NOT-02 | Recevoir des notifications push | Mobile, Base | Phase 2 |
| DIV-01 | Interface en malgache et en français | Mobile, Web | Phase 2 |
| DIV-02 | Consultation hors connexion des dernières annonces vues | Mobile | Phase 2 |
| DIV-03 | Avis sur les vendeurs | Mobile | Plus tard |
| DIV-04 | Commandes groupées | Mobile | Plus tard |
| DIV-05 | Alertes météo et conseils agricoles | Mobile | Plus tard |

## 3. Parcours principaux

**Publier une annonce**
1. Le producteur se connecte, puis active le rôle `producteur` dans son profil s'il ne l'a pas déjà.
2. Il renseigne son téléphone et choisit de le rendre visible ou non.
3. Il ouvre l'onglet « Publier », remplit le formulaire et ajoute ses photos.
4. L'annonce est publiée, active pour la durée choisie, puis elle expire seule.
5. Il peut la modifier, la renouveler ou la marquer « vendue » depuis « Mes annonces ».

**Trouver un produit et contacter le vendeur**
1. L'acheteur ouvre l'application, avec ou sans compte, et cherche « carotte ».
2. Il filtre par région ou commune et consulte les fiches.
3. Sur la fiche choisie, il voit le prix, la quantité et le vendeur.
4. Si le vendeur a rendu son téléphone visible et que l'acheteur est connecté, il l'appelle ou lui écrit sur WhatsApp. Sinon, il n'y a pas de moyen de contact pour le MVP.

**Modérer une annonce signalée**
1. Un utilisateur signale une annonce avec un motif.
2. Le modérateur ouvre la liste des signalements, avec l'annonce concernée.
3. S'il juge le signalement fondé, il retire l'annonce, puis marque le signalement « traité ». Sinon, il le marque « rejeté ».
4. Le vendeur ne peut plus modifier, réactiver ou supprimer une annonce retirée.

## 4. Règles générales

- Les prix sont indicatifs, en ariary, par unité, et toujours datés.
- Une annonce expire automatiquement : elle disparaît des recherches sans intervention.
- Un téléphone n'est visible qu'avec l'accord du vendeur, et seulement pour un utilisateur connecté.
- Un utilisateur ne peut pas s'attribuer les rôles `moderateur` ou `admin`.
- Toute action sensible est protégée par les règles RLS de la base, pas seulement par l'interface.

## 5. Hors périmètre pour l'instant

Paiement en ligne, livraison, gestion de stock, publicité et facturation. E-Antsena met en relation : la vente se conclut entre l'acheteur et le vendeur.
