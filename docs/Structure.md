# Structure du projet E-Antsena

```text
e-antsena/
├── .gitignore                      # .env, node_modules, dist
├── README.md
├── package.json                    # "workspaces": ["web", "mobile", "shared"]
├── package-lock.json               # Un seul pour tous les workspaces
├── docs/
│   ├── Theme.md
│   └── Structure.md
│
├── shared/                         # Code commun au web et au mobile
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts
│       ├── database.ts             # Généré par la CLI, ne pas modifier à la main
│       └── supabase.ts             # createClient typé (URL et clé en paramètres)
│
├── supabase/
│   ├── config.toml
│   ├── migrations/                 # Créées avec `supabase migration new <nom>`
│   │   ├── <horodatage>_init_schema.sql        # Tables, vue price_stats, triggers, RLS, Storage
│   │   └── <horodatage>_donnees_reference.sql  # Régions, communes, catégories, produits
│   ├── seed.sql                    # Données de test uniquement
│   ├── tests/
│   │   └── rls_test.sql            # Vérification des règles d'accès
│   └── functions/
│       └── send-notification/      # Plus tard (hors première version)
│           └── index.ts
│
├── web/                            # Vue 3 + TypeScript : administration et modération
│   ├── .env.example
│   ├── .env                        # VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY (ignoré par Git)
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── index.html
│   └── src/
│       ├── main.ts
│       ├── App.vue
│       ├── lib/
│       │   └── supabase.ts         # Initialise le client de shared/ avec les variables .env
│       ├── router/
│       │   └── index.ts            # Routes protégées (admin, moderateur)
│       ├── stores/
│       │   └── auth.ts             # Session et rôles
│       ├── services/
│       │   ├── listingsService.ts  # Modération des annonces
│       │   ├── reportsService.ts   # Signalements
│       │   ├── usersService.ts     # Rôles et vérification des profils
│       │   ├── productsService.ts  # Produits, catégories, régions, communes
│       │   └── statsService.ts     # Lecture de la vue price_stats
│       ├── views/
│       │   ├── LoginView.vue
│       │   ├── DashboardView.vue
│       │   ├── ListingsModerationView.vue
│       │   ├── ReportsView.vue
│       │   ├── UsersManagementView.vue
│       │   └── ProductsCatalogView.vue
│       └── components/
│           ├── Navbar.vue
│           ├── Sidebar.vue
│           └── StatusBadge.vue
│
└── mobile/                         # Ionic + Vue 3 + TypeScript + Capacitor
    ├── .env.example
    ├── .env                        # Ignoré par Git
    ├── package.json
    ├── tsconfig.json
    ├── capacitor.config.ts
    ├── vite.config.ts
    ├── index.html
    ├── android/                    # Projet natif, à versionner
    └── src/
        ├── main.ts
        ├── App.vue
        ├── lib/
        │   └── supabase.ts
        ├── router/
        │   └── index.ts
        ├── stores/
        │   └── auth.ts             # Session et rôles
        ├── services/
        │   ├── profileService.ts   # Profil, rôles, téléphone et consentement
        │   ├── listingsService.ts  # Recherche, publication, modification, statut « vendue »
        │   ├── storageService.ts   # Compression et envoi des photos
        │   ├── reportsService.ts
        │   ├── priceStatsService.ts
        │   ├── favoritesService.ts      # Plus tard
        │   └── notificationsService.ts  # Plus tard
        ├── views/
        │   ├── TabsPage.vue
        │   ├── AuthPage.vue
        │   ├── HomePage.vue
        │   ├── SearchPage.vue
        │   ├── ListingDetailPage.vue    # Fiche, contact, signalement
        │   ├── CreateListingPage.vue
        │   ├── EditListingPage.vue
        │   ├── MyListingsPage.vue
        │   ├── ProfilePage.vue
        │   └── FavoritesPage.vue        # Plus tard
        └── components/
            ├── ListingCard.vue
            ├── RegionFilter.vue
            └── PhotoUploader.vue
```

## Commandes utiles

```bash
supabase migration new init_schema
supabase db reset          # rejoue les migrations puis seed.sql en local
supabase gen types typescript --local > shared/src/database.ts
```

## Ordre de réalisation conseillé

1. `supabase/`
2. `mobile/` : inscription, publication, recherche, contact, signalement
3. `web/` : modération
4. Favoris et notifications
