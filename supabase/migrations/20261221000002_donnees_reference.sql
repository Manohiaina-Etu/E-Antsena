-- ========== Données de départ ==========
insert into public.regions (nom) values
('Diana'),('Sava'),('Itasy'),('Analamanga'),('Vakinankaratra'),('Bongolava'),('Sofia'),('Boeny'),
('Betsiboka'),('Melaky'),('Alaotra-Mangoro'),('Atsinanana'),('Analanjirofo'),('Amoron''i Mania'),
('Haute Matsiatra'),('Vatovavy'),('Fitovinany'),('Atsimo-Atsinanana'),('Ihorombe'),('Menabe'),
('Atsimo-Andrefana'),('Androy'),('Anosy'),('Ambatosoa');

insert into public.communes (region_id, nom)
select r.id, v.commune from (values ('Analamanga','Antananarivo'),('Vakinankaratra','Antsirabe'))
  v(region, commune) join public.regions r on r.nom = v.region;

insert into public.categories (nom) values
('Légumes'),('Fruits'),('Céréales'),('Élevage'),('Pêche'),('Miel'),('Produits transformés');

insert into public.products (categorie_id, nom, unite_defaut)
select c.id, v.nom, v.unite from (values ('Légumes','Carotte','kg'),('Céréales','Riz','kg'),('Miel','Miel','litre'))
  v(cat, nom, unite) join public.categories c on c.nom = v.cat;
