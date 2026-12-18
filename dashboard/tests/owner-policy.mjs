import { PGlite } from '@electric-sql/pglite';
const db = new PGlite();
await db.exec(`create role authenticated; create role anon; create role service_role bypassrls; create schema auth; grant usage on schema auth to authenticated, anon; create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$; create table public.glucose_readings (id integer, glucose_mg_dl integer); insert into public.glucose_readings values (1, 123); alter table public.glucose_readings enable row level security; grant select, insert on public.glucose_readings to service_role; create policy health360_owner_read on public.glucose_readings for select to authenticated using ((select auth.jwt()->'app_metadata'->>'health360_owner') = 'true' and (select auth.jwt()->>'is_anonymous') = 'false'); grant select on public.glucose_readings to authenticated;`);
async function count(role, claims){ await db.exec(`reset role; set role ${role};`); await db.query("select set_config('request.jwt.claims', $1, false)",[JSON.stringify(claims)]); return (await db.query('select count(*)::int as n from public.glucose_readings')).rows[0].n; }
async function check(name, role, claims, expected){ let result; try { result=await count(role,claims) } catch(e){ result='denied'; } if(result!==expected) throw Error(`${name}: got ${result}, expected ${expected}`); console.log(`PASS ${name}`); }
await check('owner reads', 'authenticated',{is_anonymous:false,app_metadata:{health360_owner:true}},1);
await check('other user denied rows','authenticated',{is_anonymous:false,app_metadata:{}},0);
await check('anonymous signed-in user denied rows','authenticated',{is_anonymous:true,app_metadata:{health360_owner:true}},0);
await check('missing anonymous claim denied rows','authenticated',{app_metadata:{health360_owner:true}},0);
await check('anon role denied','anon',{},'denied');
await check('service role retains access','service_role',{},1);
await db.exec('reset role; set role authenticated;');
try { await db.exec('insert into public.glucose_readings values (2, 100)'); throw Error('unexpected write access'); } catch(e) { if(e.message==='unexpected write access') throw e; console.log('PASS authenticated writes denied'); }
await db.close();
