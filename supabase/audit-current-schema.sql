-- Query READ ONLY. Jalankan melalui SQL Editor project Supabase AntriYuk.
-- Tidak mengubah data atau permission. Jangan bagikan output yang mengandung rahasia.

-- Tabel, kolom, tipe, default
select table_name, column_name, data_type, column_default, is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name in ('profiles','places','services','queues','audit_logs')
order by table_name, ordinal_position;

-- Status RLS
select n.nspname as schema_name, c.relname as table_name,
       c.relrowsecurity as rls_enabled, c.relforcerowsecurity as rls_forced
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('profiles','places','services','queues','audit_logs')
  and c.relkind in ('r','p')
order by c.relname;

-- Kebijakan RLS; periksa kondisi true dan role yang terlalu luas
select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies where schemaname = 'public'
  and tablename in ('profiles','places','services','queues','audit_logs')
order by tablename, policyname;

-- Grants tabel dan kolom untuk role API
select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public' and grantee in ('anon','authenticated','PUBLIC')
order by table_name,grantee,privilege_type;
select grantee, table_name, column_name, privilege_type
from information_schema.role_column_grants
where table_schema = 'public' and grantee in ('anon','authenticated','PUBLIC')
order by table_name,grantee,column_name,privilege_type;

-- Fungsi RPC dan hak execute (definisi SQL, bukan data pengguna)
select p.proname as function_name, pg_get_function_identity_arguments(p.oid) as arguments,
       p.prosecdef as security_definer, p.proconfig as settings,
       has_function_privilege('anon', p.oid, 'EXECUTE') as anon_execute,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_execute,
       pg_get_functiondef(p.oid) as definition
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.prokind = 'f'
  and (p.proname like 'super_admin_%' or p.proname in ('take_queue_ticket','handle_new_user'))
order by p.proname;
select schemaname, tablename, indexname, indexdef
from pg_indexes where schemaname = 'public'
  and tablename in ('profiles','places','services','queues','audit_logs')
order by tablename,indexname;

-- Trigger non-internal yang berkaitan dengan tabel aplikasi dan auth.users
select n.nspname as schema_name, c.relname as table_name, t.tgname, pg_get_triggerdef(t.oid)
from pg_trigger t join pg_class c on c.oid = t.tgrelid
join pg_namespace n on n.oid=c.relnamespace
where not t.tgisinternal and (
  (n.nspname='public' and c.relname in ('profiles','places','services','queues','audit_logs'))
  or (n.nspname='auth' and c.relname='users')
)
order by n.nspname,c.relname,t.tgname;
