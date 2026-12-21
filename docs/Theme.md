# E-Antsena
## Contexte du projet

### 1. Présentation du thème

**E-Antsena** est une petite application web et mobile qui met en relation les producteurs locaux (agriculteurs, éleveurs, pisciculteurs, apiculteurs et petits transformateurs), les commerçants, les revendeurs et les consommateurs à Madagascar.

L’application permet aux producteurs de publier les produits qu’ils ont disponibles, leur prix, la quantité, la localisation et les photos. Les acheteurs peuvent ensuite rechercher les produits disponibles près d’eux, comparer les offres et contacter directement les vendeurs.

E-Antsena vise à réduire le manque d’information entre les producteurs et les acheteurs, à rendre les prix plus visibles et à faciliter l’accès aux marchés locaux.

### 2. Problème à résoudre

À Madagascar, de nombreux producteurs rencontrent des difficultés pour vendre leurs produits au bon moment et au bon prix. Ils manquent souvent d’informations fiables sur les prix pratiqués dans les différents marchés, sur les acheteurs disponibles ou sur les périodes de forte demande.

De leur côté, les commerçants, les restaurants, les revendeurs et les consommateurs peuvent avoir du mal à trouver des produits frais, disponibles et proches de leur zone.

Les informations sur les prix et les offres sont souvent dispersées, transmises par bouche-à-oreille ou difficilement accessibles. Cela peut entraîner :

- Des ventes à des prix trop bas pour les producteurs.
- Des pertes de produits périssables faute d’acheteur.
- Des difficultés pour les acheteurs à trouver des fournisseurs fiables.
- Une faible transparence sur les prix du marché.
- Une dépendance importante envers les intermédiaires.

Le secteur agricole malgache fait face à des défis liés à la productivité, à la sécurité alimentaire, à l’accès au marché et à la résilience face au changement climatique. La Stratégie de transformation digitale de l’Agriculture à Madagascar 2024-2028 identifie d’ailleurs la digitalisation comme un levier pour améliorer ces aspects.

### 3. Solution proposée

E-Antsena est une plateforme numérique simple qui permet de :

- Publier des offres de produits.
- Rechercher des produits par nom, catégorie, région ou commune.
- Consulter les prix, les quantités disponibles et les photos.
- Contacter directement un producteur ou un revendeur.
- Signaler une annonce obsolète, incorrecte ou frauduleuse.
- Suivre les prix moyens par produit et par région.
- Recevoir des notifications pour les nouvelles offres ou les alertes de prix.

L’application ne remplace pas les marchés physiques. Elle les complète en rendant les offres plus visibles et en facilitant la mise en relation.

### 4. Objectifs du projet

#### Objectif général

Faciliter l’accès des producteurs et des acheteurs aux informations sur les produits disponibles à Madagascar.

#### Objectifs spécifiques

- Permettre aux producteurs de publier facilement leurs produits disponibles.
- Aider les acheteurs à trouver des produits proches d’eux.
- Rendre les prix plus transparents.
- Réduire les pertes liées aux produits invendus.
- Favoriser les échanges directs entre producteurs et acheteurs.
- Offrir un outil simple, accessible et adapté aux réalités locales.

### 5. Utilisateurs cibles

| Utilisateur | Besoin principal | Actions possibles |
|---|---|---|
| Producteur | Vendre ses produits et trouver des acheteurs | Créer un profil, publier une offre, répondre aux contacts |
| Commerçant ou revendeur | Trouver des fournisseurs fiables | Rechercher, comparer et contacter les vendeurs |
| Consommateur | Trouver des produits frais et locaux | Rechercher, consulter les prix et contacter les vendeurs |
| Coopérative ou modérateur | Garantir la fiabilité des annonces | Valider les profils, corriger ou retirer les annonces |
| Administrateur | Gérer la plateforme | Gérer les utilisateurs, catégories, régions et signalements |

### 6. Fonctionnalités principales

#### Version minimale viable (MVP)

- Inscription et connexion des utilisateurs.
- Création d’un profil producteur.
- Publication d’une offre de produit.
- Ajout de photos, prix, quantité, unité et localisation.
- Recherche de produits par nom, catégorie et région.
- Consultation des fiches produits.
- Ajout de favoris.
- Contact direct avec le vendeur.
- Signalement d’une annonce.
- Notifications pour les nouvelles offres.
- Interface web pour les modérateurs et administrateurs.

#### Fonctionnalités futures

- Suivi des prix moyens par produit et par marché.
- Alertes de prix personnalisées.
- Alertes météorologiques.
- Conseils agricoles simples.
- Messagerie interne ou intégration WhatsApp.
- Avis sur les vendeurs.
- Commandes groupées.
- Statistiques pour les coopératives et les autorités locales.

### 7. Exemple d’utilisation

Un producteur de légumes à Antsirabe dispose de 50 kg de carottes prêtes à être vendues.

Il se connecte à E-Antsena, publie une annonce avec :

- Produit : carottes.
- Quantité : 50 kg.
- Prix : 4 500 Ar/kg.
- Localisation : Antsirabe.
- Photo du produit.
- Date de disponibilité.

Un restaurateur à Antananarivo recherche « carottes ». Il trouve l’annonce, consulte le prix et la quantité disponible, puis contacte directement le producteur.

Ainsi, le producteur trouve plus facilement un acheteur, tandis que l’acheteur accède à une offre claire et localisée.

### 8. Architecture technique proposée

| Élément | Technologie | Rôle |
|---|---|---|
| Application web | Vue.js | Interface d’administration et de gestion (modérateurs, administrateurs, statistiques) |
| Application mobile | Ionic + Vue.js | Application mobile-first pour producteurs, commerçants et consommateurs |
| Base de données | Supabase Database (PostgreSQL) | Stockage relationnel des utilisateurs, produits, annonces, favoris, signalements et statistiques de prix (avec *Row Level Security* et *PostGIS* / coordonnées si besoin) |
| Authentification | Supabase Auth | Inscription, connexion et gestion des rôles (`producteur`, `commercant`, `consommateur`, `moderateur`, `admin`) |
| Stockage de fichiers | Supabase Storage | Stockage des photos de produits et de profils avec politiques d’accès par bucket |
| Temps réel | Supabase Realtime | Mise à jour en direct des annonces, statuts ou notifications via WebSockets |
| Fonctions serveur | Supabase Edge Functions | Logique métier et automatisations (expiration des annonces, recalcul des prix moyens, validations, déclenchement de notifications) |
| Notifications push | Service externe (ex. FCM / OneSignal) déclenché via Edge Functions | Envoi des alertes de nouvelles offres ou alertes de prix sur mobile/web |
| Hébergement web | Vercel / Netlify / Cloudflare Pages (ou VPS Docker) | Déploiement de l’application web Vue.js |

### 9. Modèle de données simplifié

```text
users
  id
  nom
  telephone
  role
  region
  commune
  photoUrl
  createdAt

products
  id
  nom
  categorie
  unite
  description
  photoUrl

listings
  id
  productId
  sellerId
  titre
  prix
  quantite
  unite
  region
  commune
  geoPoint
  photoUrl
  statut
  createdAt
  updatedAt

favorites
  id
  userId
  listingId
  createdAt

reports
  id
  listingId
  userId
  motif
  statut
  createdAt

priceStats
  id
  productId
  region
  prixMoyen
  prixMin
  prixMax
  updatedAt
```

### 10. Justification de l’impact

E-Antsena répond à un besoin concret : améliorer l’accès à l’information sur les produits agricoles et faciliter les échanges entre producteurs et acheteurs.

Le projet s’inscrit dans les priorités de digitalisation agricole de Madagascar, notamment le suivi des prix des produits agricoles, l’annuaire des producteurs, l’accès au marché et l’amélioration de la résilience des agriculteurs.

Son impact peut être mesuré à travers :

- Le nombre de producteurs actifs.
- Le nombre d’offres publiées.
- Le nombre de contacts entre acheteurs et vendeurs.
- Le nombre de produits vendus grâce à la plateforme.
- La réduction des annonces obsolètes.
- L’évolution des prix moyens par produit et par région.
- Le taux de rétention des utilisateurs.

### 11. Limites et précautions

- Les prix publiés doivent rester indicatifs et être datés.
- Les annonces doivent expirer automatiquement après une période définie.
- Les données personnelles doivent être protégées.
- Les numéros de téléphone ne doivent être visibles qu’avec l’accord du vendeur.
- Les signalements doivent être modérés.

### 12. Pitch du projet

> **E-Antsena** est une application qui connecte les producteurs malgaches aux acheteurs locaux. Elle permet de publier des produits disponibles, de comparer les prix et de trouver des débouchés près de chez soi. Simple, mobile-first et adaptée aux réalités locales, E-Antsena aide à réduire le manque d’information entre producteurs, commerçants et consommateurs.