-- Ejecutar una vez en Supabase > SQL Editor (después de database/setup.sql).
-- Amplía el comentario de cada solicitud a 1500 caracteres para guardar las respuestas de cada formulario por servicio.
create or replace function public.oc_submit(request_id uuid, category text, person text, telephone text, region_name text, city_name text, email_address text, interest text, comment_text text, consent boolean)
returns void language plpgsql security definer set search_path='' as $$
begin
 if consent is not true or category is null or category not in ('quote','support','recruit') or coalesce(length(trim(person)),0) not between 1 and 100 or coalesce(length(trim(telephone)),0) not between 5 and 100 or coalesce(length(trim(region_name)),0) not between 1 and 100 or coalesce(length(trim(interest)),0) not between 1 and 150 or length(city_name)>100 or length(email_address)>150 or length(comment_text)>1500 then raise exception 'Solicitud inválida'; end if;
 insert into public.oc_cases(id,kind,name,phone,region,city,email,topic,note) values(request_id,category,trim(person),trim(telephone),region_name,coalesce(city_name,''),coalesce(email_address,''),interest,coalesce(comment_text,'')) on conflict(id) do nothing;
end $$;
