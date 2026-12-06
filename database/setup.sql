begin;
create table public.oc_admins(user_id uuid primary key references auth.users(id) on delete cascade);
create table public.oc_team(id uuid primary key default gen_random_uuid(), name text not null unique check(length(trim(name)) between 1 and 120));
create table public.oc_cases(
 id uuid primary key, kind text not null check(kind in ('quote','support','recruit')),
 name text not null,phone text not null,region text not null,city text not null,email text not null,topic text not null,note text not null,
 created_at timestamptz not null default now(),consented_at timestamptz not null default now(),
 owner_id uuid references public.oc_team(id),due date,status text not null default 'Nuevo',version int not null default 0
);
create table public.oc_history(id bigint generated always as identity primary key,case_id uuid not null references public.oc_cases(id),at timestamptz not null default now(),author uuid default auth.uid(),detail text not null);
alter table public.oc_admins enable row level security;
alter table public.oc_team enable row level security;
alter table public.oc_cases enable row level security;
alter table public.oc_history enable row level security;
revoke all on public.oc_admins,public.oc_team,public.oc_cases,public.oc_history from public,anon,authenticated;
grant select on public.oc_admins,public.oc_team,public.oc_cases,public.oc_history to authenticated;
grant insert(name) on public.oc_team to authenticated;
create policy own_role on public.oc_admins for select to authenticated using(user_id=(select auth.uid()));
create policy team_read on public.oc_team for select to authenticated using(exists(select 1 from public.oc_admins));
create policy team_add on public.oc_team for insert to authenticated with check(exists(select 1 from public.oc_admins));
create policy cases_read on public.oc_cases for select to authenticated using(exists(select 1 from public.oc_admins));
create policy history_read on public.oc_history for select to authenticated using(exists(select 1 from public.oc_admins));
create function public.oc_submit(request_id uuid, category text, person text, telephone text, region_name text, city_name text, email_address text, interest text, comment_text text, consent boolean)
returns void language plpgsql security definer set search_path='' as $$
begin
 if consent is not true or category is null or category not in ('quote','support','recruit') or coalesce(length(trim(person)),0) not between 1 and 100 or coalesce(length(trim(telephone)),0) not between 5 and 100 or coalesce(length(trim(region_name)),0) not between 1 and 100 or coalesce(length(trim(interest)),0) not between 1 and 150 or length(city_name)>100 or length(email_address)>150 or length(comment_text)>400 then raise exception 'Solicitud inválida'; end if;
 insert into public.oc_cases(id,kind,name,phone,region,city,email,topic,note) values(request_id,category,trim(person),trim(telephone),region_name,coalesce(city_name,''),coalesce(email_address,''),interest,coalesce(comment_text,'')) on conflict(id) do nothing;
end $$;
create function public.oc_follow(case_key uuid, expected_version int, new_owner uuid, next_date date, new_status text, follow_note text)
returns void language plpgsql security definer set search_path='' as $$
declare owner_label text;
begin
 if not exists(select 1 from public.oc_admins where user_id=auth.uid()) then raise exception 'Acceso restringido'; end if;
 if new_status is null or new_status not in ('Nuevo','En seguimiento','Pendiente de respuesta','Cerrado') or length(follow_note)>500 then raise exception 'Datos inválidos'; end if;
 update public.oc_cases set owner_id=new_owner,due=next_date,status=new_status,version=version+1 where id=case_key and version=expected_version;
 if not found then raise exception 'Caso actualizado por otra persona. Recarga el panel.'; end if;
 select name into owner_label from public.oc_team where id=new_owner;
 insert into public.oc_history(case_id,detail) values(case_key,concat_ws(' · ',new_status,coalesce(owner_label,'Sin asignar'),coalesce(next_date::text,'Sin fecha'),nullif(trim(follow_note),'')));
end $$;
revoke all on function public.oc_submit(uuid,text,text,text,text,text,text,text,text,boolean), public.oc_follow(uuid,int,uuid,date,text,text) from public,anon,authenticated;
grant execute on function public.oc_submit(uuid,text,text,text,text,text,text,text,text,boolean) to anon,authenticated;
grant execute on function public.oc_follow(uuid,int,uuid,date,text,text) to authenticated;
commit;
