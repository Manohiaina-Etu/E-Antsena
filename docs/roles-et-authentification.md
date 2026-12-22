# Authentification et rôles dans E-Antsena

## 1. Web et mobile : ce qui est identique, ce qui change

La technique est la même : les deux applications utilisent **Supabase Auth**, avec la même table d'utilisateurs et les mêmes rôles. Un compte créé sur l'une peut se connecter sur l'autre. Les sessions, en revanche, ne sont pas partagées : chaque application garde la sienne.

| | Web (administration) | Mobile |
|---|---|---|
| Inscription | Non : les modérateurs et administrateurs sont créés par un administrateur | Oui, ouverte à tous |
| Connexion | E-mail et mot de passe | E-mail et mot de passe (le téléphone pourra s'ajouter plus tard) |
| Rôles acceptés | `admin` et `moderateur` uniquement | Tout utilisateur connecté |
| Après la connexion | Tableau de bord | Onglets : accueil, recherche, publier, favoris, profil |
| Garde de route | Vérifie le **rôle** | Vérifie seulement qu'il y a une **session** |
| Fichiers concernés | `LoginView.vue`, `router/index.ts` | `AuthPage.vue`, `router/index.ts` |

`stores/auth.ts` est le même dans les deux applications. Le garde de route n'est qu'un confort d'affichage : la vraie protection vient des règles RLS de la base.

## 2. Les rôles

Un utilisateur peut cumuler plusieurs rôles (table `user_roles`). À l'inscription, il reçoit automatiquement `consommateur`.

| Rôle | Comment l'obtenir |
|---|---|
| `consommateur` | Automatique à l'inscription |
| `producteur` | L'utilisateur l'ajoute lui-même depuis son profil |
| `commercant` | L'utilisateur l'ajoute lui-même depuis son profil |
| `moderateur` | Attribué par un administrateur |
| `admin` | Attribué par un administrateur (le premier, via le SQL Editor) |

Un utilisateur ne peut pas se donner lui-même `moderateur` ou `admin`.

## 3. Actions possibles par rôle

Chaque ligne s'ajoute à celle du dessus.

### Visiteur (non connecté)

- Consulter les annonces actives et non expirées, avec leurs photos.
- Consulter les régions, communes, catégories et produits.
- Consulter les prix moyens par produit et par région.
- Voir les profils des vendeurs (nom, photo, mention « vérifié »).
- Ne voit **pas** les numéros de téléphone.

### Consommateur

- Modifier son profil (nom, commune, photo).
- Enregistrer son téléphone et choisir s'il est visible.
- Voir le téléphone d'un vendeur quand celui-ci l'a rendu visible.
- Ajouter ou retirer des favoris.
- S'abonner aux notifications d'un produit.
- Signaler une annonce (une seule fois par annonce).
- S'attribuer les rôles `producteur` ou `commercant`.

### Producteur et commerçant

- Publier une annonce (prix, quantité, unité, commune, photos). Elle est active pendant 14 jours par défaut.
- Modifier ses annonces, les marquer « vendue » ou les supprimer.
- Ajouter ou retirer les photos de ses annonces.
- Voir toutes ses annonces, y compris vendues, expirées ou retirées.

Limite : une annonce **retirée par la modération** ne peut plus être modifiée, réactivée ou supprimée par son auteur.

### Modérateur

- Voir toutes les annonces, quel que soit leur statut.
- Modifier une annonce ou la retirer (statut `retiree`).
- Voir tous les signalements et changer leur statut (`ouvert`, `traite`, `rejete`).
- Voir les numéros de téléphone, même quand ils sont masqués au public.
- Marquer un profil comme vérifié ou non (fonction `verifier_profil`).

### Administrateur

- Tout ce que fait un modérateur.
- Gérer les référentiels : régions, communes, catégories, produits.
- Voir, ajouter et retirer les rôles de tous les utilisateurs (y compris `moderateur` et `admin`).

## 4. Résumé en tableau

| Action | Visiteur | Consommateur | Producteur / commerçant | Modérateur | Admin |
|---|:-:|:-:|:-:|:-:|:-:|
| Voir les annonces actives | ✅ | ✅ | ✅ | ✅ | ✅ |
| Voir les prix moyens | ✅ | ✅ | ✅ | ✅ | ✅ |
| Voir un téléphone rendu visible | ❌ | ✅ | ✅ | ✅ | ✅ |
| Gérer ses favoris | ❌ | ✅ | ✅ | ✅ | ✅ |
| Signaler une annonce | ❌ | ✅ | ✅ | ✅ | ✅ |
| Publier une annonce | ❌ | ❌ | ✅ | ❌ | ❌ |
| Modifier ou supprimer ses annonces | ❌ | ❌ | ✅ | ❌ | ❌ |
| Voir toutes les annonces (tout statut) | ❌ | ❌ | ❌ | ✅ | ✅ |
| Retirer une annonce | ❌ | ❌ | ❌ | ✅ | ✅ |
| Traiter les signalements | ❌ | ❌ | ❌ | ✅ | ✅ |
| Voir tous les téléphones | ❌ | ❌ | ❌ | ✅ | ✅ |
| Vérifier un profil | ❌ | ❌ | ❌ | ✅ | ✅ |
| Gérer régions, catégories, produits | ❌ | ❌ | ❌ | ❌ | ✅ |
| Attribuer ou retirer des rôles | ❌ | ❌ | ❌ | ❌ | ✅ |
| Se connecter à l'administration web | ❌ | ❌ | ❌ | ✅ | ✅ |

Un modérateur ou un administrateur ne publie pas d'annonce avec ces rôles seuls : il doit aussi avoir le rôle `producteur` ou `commercant`.
