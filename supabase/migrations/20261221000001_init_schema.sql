-- E-Antsena : schéma PostgreSQL pour Supabase
-- À exécuter une seule fois, sur un projet vide (SQL Editor).

create extension if not exists postgis with schema extensions;

-- ========== Types ==========
create type public.role_utilisateur as enum ('producteur','commercant','consommateur','moderateur','admin');
create type public.statut_annonce as enum ('active','vendue','retiree');
create type public.statut_signalement as enum ('ouvert','traite','rejete');

-- ========== Utilisateurs ==========
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nom text not null default '',
  commune_id bigint,
  photo_path text,
  verifie boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.role_utilisateur not null,
  primary key (user_id, role)
);

-- Séparé de profiles : la RLS filtre des lignes, pas des colonnes
create table public.profile_contacts (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  telephone text not null,
  visible boolean not null default false
);

-- ========== Référentiels ==========
create table public.regions (
  id bigint generated always as identity primary key,
  nom text not null unique
);
create table public.communes (
  id bigint generated always as identity primary key,
  region_id bigint not null references public.regions(id),
  nom text not null,
  unique (region_id, nom)
);
alter table public.profiles add foreign key (commune_id) references public.communes(id);

create table public.categories (
  id bigint generated always as identity primary key,
  nom text not null unique
);
create table public.products (
  id bigint generated always as identity primary key,
  categorie_id bigint not null references public.categories(id),
  nom text not null unique,
  unite_defaut text not null default 'kg'
);

-- ========== Annonces ==========
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  product_id bigint not null references public.products(id),
  commune_id bigint not null references public.communes(id),
  titre text not null,
  description text,
  prix numeric(12,2) not null check (prix > 0),          -- en ariary, par unité
  quantite numeric(12,2) not null check (quantite > 0),
  unite text not null,
  position extensions.geography(point, 4326),
  statut public.statut_annonce not null default 'active',
  date_disponibilite date not null default current_date,
  expires_at timestamptz not null default now() + interval '14 days',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.listing_photos (
  id bigint generated always as identity primary key,
  listing_id uuid not null references public.listings(id) on delete cascade,
  path text not null,
  ordre smallint not null default 0
);

create table public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create table public.reports (
  id bigint generated always as identity primary key,
  listing_id uuid not null references public.listings(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  motif text not null,
  statut public.statut_signalement not null default 'ouvert',
  created_at timestamptz not null default now(),
  unique (listing_id, user_id)
);

-- Notifications
create table public.subscriptions (
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id bigint not null references public.products(id) on delete cascade,
  primary key (user_id, product_id)
);
create table public.device_tokens (
  token text primary key,
  user_id uuid not null references public.profiles(id) on delete cascade
);

create index on public.listings (product_id, commune_id) where statut = 'active';
create index on public.listings (seller_id);
create index on public.listings using gist (position);
create index on public.listing_photos (listing_id);

-- Prix moyens calculés à la volée (pas de table à synchroniser)
create view public.price_stats with (security_invoker = true) as
select l.product_id, c.region_id, l.unite,
       round(avg(l.prix), 2) as prix_moyen, min(l.prix) as prix_min,
       max(l.prix) as prix_max, count(*) as nb_annonces,
       max(l.updated_at) as mis_a_jour
from public.listings l
join public.communes c on c.id = l.commune_id
where l.statut = 'active' and l.expires_at > now()
group by l.product_id, c.region_id, l.unite;

-- ========== Fonctions et triggers ==========
create function public.has_role(roles public.role_utilisateur[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles
                 where user_id = (select auth.uid()) and role = any(roles));
$$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, nom) values (new.id, coalesce(new.raw_user_meta_data->>'nom', ''));
  insert into public.user_roles values (new.id, 'consommateur');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
create trigger listings_updated before update on public.listings
for each row execute function public.touch_updated_at();

-- ========== Droits ==========
revoke all on all tables in schema public from anon, authenticated;
grant select on public.profiles, public.regions, public.communes, public.categories,
  public.products, public.listings, public.listing_photos, public.price_stats to anon, authenticated;
grant select on public.user_roles, public.profile_contacts, public.favorites,
  public.reports, public.subscriptions, public.device_tokens to authenticated;
grant update (nom, commune_id, photo_path) on public.profiles to authenticated;  -- pas "verifie"
grant insert, delete on public.user_roles to authenticated;
grant insert, update, delete on public.profile_contacts, public.listings,
  public.listing_photos, public.device_tokens to authenticated;
grant insert, delete on public.favorites, public.subscriptions to authenticated;
grant insert (listing_id, user_id, motif), update (statut) on public.reports to authenticated;
grant insert, update, delete on public.regions, public.communes,
  public.categories, public.products to authenticated;  -- limité aux admins par RLS
grant all on all tables in schema public to service_role;

-- ========== Row Level Security ==========
do $$
declare t text;
begin
  foreach t in array array['profiles','user_roles','profile_contacts','regions','communes','categories',
    'products','listings','listing_photos','favorites','reports','subscriptions','device_tokens'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
  foreach t in array array['regions','communes','categories','products'] loop
    execute format('create policy lecture on public.%I for select using (true)', t);
    execute format($p$create policy admin on public.%I for all to authenticated
      using (public.has_role('{admin}')) with check (public.has_role('{admin}'))$p$, t);
  end loop;
end $$;

create policy lecture on public.profiles for select using (true);
create policy modifier on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Un utilisateur ne peut pas se donner le rôle moderateur ou admin
create policy lecture on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_role('{admin}'));
create policy ajouter on public.user_roles for insert to authenticated with check (
  (user_id = auth.uid() and role in ('producteur','commercant','consommateur'))
  or public.has_role('{admin}'));
create policy retirer on public.user_roles for delete to authenticated
  using (user_id = auth.uid() or public.has_role('{admin}'));

create policy lecture on public.profile_contacts for select to authenticated
  using (visible or user_id = auth.uid() or public.has_role('{moderateur,admin}'));
create policy gerer on public.profile_contacts for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy lecture on public.listings for select using (
  (statut = 'active' and expires_at > now())
  or seller_id = auth.uid() or public.has_role('{moderateur,admin}'));
create policy publier on public.listings for insert to authenticated with check (
  seller_id = auth.uid() and statut = 'active'
  and public.has_role('{producteur,commercant}'));
-- Une annonce retirée par la modération ne peut plus être réactivée par le vendeur
create policy modifier on public.listings for update to authenticated
  using (seller_id = auth.uid() and statut <> 'retiree')
  with check (seller_id = auth.uid() and statut <> 'retiree');
create policy supprimer on public.listings for delete to authenticated
  using (seller_id = auth.uid() and statut <> 'retiree');
create policy moderer on public.listings for update to authenticated
  using (public.has_role('{moderateur,admin}'))
  with check (public.has_role('{moderateur,admin}'));

create policy lecture on public.listing_photos for select using (
  exists (select 1 from public.listings l where l.id = listing_id));
create policy gerer on public.listing_photos for all to authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = auth.uid()))
  with check (exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = auth.uid()));

create policy perso on public.favorites for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy perso on public.subscriptions for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy perso on public.device_tokens for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy lecture on public.reports for select to authenticated
  using (user_id = auth.uid() or public.has_role('{moderateur,admin}'));
create policy signaler on public.reports for insert to authenticated with check (user_id = auth.uid());
create policy traiter on public.reports for update to authenticated
  using (public.has_role('{moderateur,admin}'));

-- La vérification d'un profil passe par cette fonction
create function public.verifier_profil(cible uuid, valeur boolean default true) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_role('{moderateur,admin}') then raise exception 'Accès refusé'; end if;
  update public.profiles set verifie = valeur where id = cible;
end $$;

-- ========== Photos (Storage) : chacun écrit dans son dossier <uid>/ ==========
insert into storage.buckets (id, name, public) values ('photos','photos', true);
create policy photos_ajout on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy photos_lecture on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy photos_suppression on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

