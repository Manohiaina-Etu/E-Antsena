# E-Antsena

Application web et mobile qui met en relation les producteurs locaux et les acheteurs à Madagascar.
Contexte, objectifs et modèle de données : `docs/Theme.md`. Arborescence du projet : `docs/Structure.md`.

| Dossier | Rôle |
|---|---|
| `supabase/` | Base de données (migrations SQL), règles d'accès, Edge Functions |
| `shared/` | Code commun au web et au mobile (client Supabase, types) |
| `web/` | Administration et modération (Vue 3 + TypeScript) |
| `mobile/` | Application pour producteurs, commerçants et consommateurs (Ionic + Vue 3 + Capacitor) |

## 1. Prérequis

- Node.js 22 ou plus récent (`node -v` pour vérifier)
- Un compte gratuit sur [supabase.com](https://supabase.com)
- Docker n'est **pas** nécessaire : on utilise un projet Supabase en ligne

Les commandes ci-dessous fonctionnent dans l'invite de commandes Windows et dans PowerShell.
Sous Linux ou macOS, remplace `copy` par `cp` et les `\` par des `/`.

## 2. Créer le projet Supabase

1. Sur supabase.com, crée un compte puis un projet. Choisis une région proche de Madagascar et **note le mot de passe de la base**.
2. Ouvre **SQL Editor**, colle tout le contenu de `e-antsena.sql` et clique sur **Run**, **une seule fois**.
   Si tu préfères passer par la CLI, utilise la méthode de l'étape 5 (`db push`) et ne lance pas le script à la main.
3. Vérifie le résultat :
   - **Table Editor** : les tables sont là, `regions` contient 24 lignes.
   - **Storage** : le bucket `photos` existe.
4. Pour le développement, désactive **Confirm email** (**Authentication**, réglages de connexion par e-mail). Réactive-le avant d'ouvrir l'application au public.

## 3. Créer l'administrateur

Dans **Authentication > Users**, ajoute un utilisateur (e-mail et mot de passe), puis lance dans le SQL Editor :

```sql
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = 'ton@email.mg';
```

Sans ce rôle, la connexion à l'administration web est refusée. Un utilisateur ne peut pas se donner lui-même le rôle `admin` ou `moderateur`.

## 4. Configurer l'application

À la racine du projet :

```bat
npm install
copy web\.env.example web\.env
copy mobile\.env.example mobile\.env
```

Ouvre les **deux** fichiers `.env` et remplis-les :

```env
VITE_SUPABASE_URL=https://<ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<clé anon ou publishable>
```

- L'URL se trouve sous le bouton **Connect** du projet. La clé publique est dans **Project Settings > API Keys**.
- N'utilise **jamais** la clé `secret` ou `service_role` dans `web/` ni dans `mobile/`.
- Les fichiers `.env` sont ignorés par Git. Après toute modification, redémarre le serveur de développement : Vite ne relit pas `.env` à chaud.

## 5. Relier la CLI Supabase (optionnel mais recommandé)

Ces commandes ne servent pas à faire tourner l'application : elles permettent d'utiliser la CLI pour les migrations et les types.

Cette version de la CLI vise par défaut une base locale, qui demande Docker. Ajoute donc `--remote` pour cibler ton projet en ligne.

```bat
npx supabase login
npx supabase link --project-ref <ref>
```

- `login` connecte la CLI à ton compte.
- `link` associe le dossier au projet en ligne. `<ref>` est l'identifiant du projet, sans les chevrons : une suite d'environ 20 lettres, visible dans l'URL du tableau de bord (`.../dashboard/project/<ref>`) ou dans l'URL de l'API (`https://<ref>.supabase.co`). La CLI peut demander le mot de passe de la base (réinitialisable dans **Project Settings > Database**).

**Si tu as exécuté `e-antsena.sql` à la main (étape 2)**, signale à la CLI que les deux migrations sont déjà appliquées, sinon un futur `db push` échouerait avec « table existe déjà » :

```bat
npx supabase migration repair --status applied 20261221000001 20261221000002 --remote
```

**Si tu n'as pas exécuté le script à la main**, applique les migrations avec la CLI :

```bat
npx supabase db push
```

(ajoute `--remote` si la CLI le demande). Les migrations passent dans l'ordre : `init_schema`, puis `donnees_reference`.

**Générer les types TypeScript** à partir de la base :

```bat
npx supabase gen types typescript --linked > shared\src\database.ts
```

Relance cette commande après chaque changement de schéma. Sous PowerShell 5, la redirection `>` enregistre en UTF-16, ce que TypeScript lit mal : utilise l'invite de commandes classique ou PowerShell 7. Si la CLI affiche le message « local stack », ajoute `--remote`.

## 6. Lancer l'application

**Administration web**

```bat
npm run dev:web
```

Ouvre `http://localhost:5173` et connecte-toi avec le compte administrateur : tu dois arriver sur le tableau de bord.

**Application mobile** (dans un second terminal)

```bat
npm run dev:mobile
```

Ouvre `http://localhost:5174`.

Les deux serveurs rechargent la page quand tu modifies le code, et s'arrêtent avec `Ctrl+C`.

## 7. Tester que le mobile fonctionne

**Dans le navigateur.** Ouvre `F12`, puis le mode appareil (icône téléphone/tablette) pour simuler un smartphone. Tu dois voir une barre d'onglets en bas : Accueil, Recherche, Publier, Favoris, Profil. Chaque page est vide pour l'instant, avec son titre.

**Vérifier la connexion à Supabase.** Les pages ne font encore aucun appel à la base. Pour tester, remplace temporairement le contenu de `mobile/src/views/HomePage.vue` par :

```vue
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue'
import { supabase } from '../lib/supabase'

const message = ref('Chargement...')

onMounted(async () => {
  const { count, error } = await supabase
    .from('regions')
    .select('*', { count: 'exact', head: true })
  message.value = error ? `Erreur : ${error.message}` : `${count} régions trouvées`
})
</script>
<template>
  <ion-page>
    <ion-header><ion-toolbar><ion-title>Accueil</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">{{ message }}</ion-content>
  </ion-page>
</template>
```

Tu dois lire « 24 régions trouvées ». Sinon, vérifie `mobile/.env` (URL, clé publique et non `secret`), puis redémarre `npm run dev:mobile`.

**Sur un vrai téléphone** (même Wi-Fi que le PC) :

```bat
npm run dev -w mobile -- --host
```

Vite affiche une adresse du type `http://192.168.x.x:5174` : ouvre-la dans le navigateur du téléphone. Si rien ne s'affiche, autorise Node.js dans le pare-feu Windows.

## 8. Application Android (plus tard)

Il faut Android Studio.

```bat
npm run build -w mobile
cd mobile
npx cap add android
```

`cap add android` n'est à faire qu'une fois. Le dossier `mobile/android/` doit ensuite être versionné.

## 9. Résumé des commandes

| Commande | Effet |
|---|---|
| `npm install` | Installe les dépendances de `web`, `mobile` et `shared` |
| `npm run dev:web` | Administration sur `http://localhost:5173` |
| `npm run dev:mobile` | Mobile sur `http://localhost:5174` |
| `npm run build` | Compile le web et le mobile (vérifie aussi les types) |
| `npx supabase login` | Connecte la CLI à ton compte Supabase |
| `npx supabase link --project-ref <ref>` | Associe le dossier au projet en ligne |
| `npx supabase migration repair ... --remote` | Déclare des migrations comme déjà appliquées |
| `npx supabase db push` | Applique les nouvelles migrations au projet en ligne |
| `npx supabase gen types typescript --linked` | Génère les types TypeScript de la base |

## 10. Notes

- **Sécurité** : la protection des données repose sur les règles RLS de la base, pas sur le code de l'application. Les fichiers `services/` regroupent seulement les appels à l'API de Supabase.
- **Projet gratuit** : il peut être mis en pause après une période d'inactivité. Réactive-le depuis le tableau de bord.
- **Nouveau changement de schéma** : crée une migration avec `npx supabase migration new <nom>`, écris le SQL, puis `db push`, puis regénère les types.
- **Hors Docker** : `supabase start` et `supabase test db` ne sont pas utilisables sans Docker. Le fichier `supabase/tests/rls_test.sql` pourra servir plus tard.
