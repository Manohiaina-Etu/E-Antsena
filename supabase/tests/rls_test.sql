begin;
create extension if not exists pgtap with schema extensions;
select plan(2);
set local role anon;
select isnt_empty('select 1 from public.regions', 'les régions sont publiques');
select throws_ok('select 1 from public.profile_contacts', '42501', null, 'les téléphones sont fermés aux anonymes');
select * from finish();
rollback;
