-- Standalone development schema for Supabase. Run only in a test project.
create table public.student_profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null check (char_length(display_name) between 1 and 60),
 model text not null default 'boy' check (model in ('boy','girl')),
 created_at timestamptz not null default now()
);
create table public.ticket_ledger (
 id bigint generated always as identity primary key,
 student_id uuid not null references public.student_profiles(id) on delete cascade,
 delta integer not null check(delta <> 0),
 source text not null,
 event_id uuid not null,
 created_at timestamptz not null default now(),
 unique(student_id,source,event_id)
);
alter table public.student_profiles enable row level security;
alter table public.ticket_ledger enable row level security;
create policy own_profile on public.student_profiles for select to authenticated using (auth.uid()=id);
create policy own_tickets on public.ticket_ledger for select to authenticated using (auth.uid()=student_id);
revoke all on public.student_profiles, public.ticket_ledger from anon, authenticated;
grant select on public.student_profiles, public.ticket_ledger to authenticated;
grant update(model) on public.student_profiles to authenticated;
create policy own_model on public.student_profiles for update to authenticated using(auth.uid()=id) with check(auth.uid()=id);
-- Trusted backend only: issue tickets after verified challenge completion.
-- Serialize all balance changes by locking the student profile row.
create function public.change_tickets(p_student uuid,p_delta integer,p_source text,p_event uuid)
returns bigint language plpgsql security definer set search_path='' as $$
declare balance bigint;
begin
 perform 1 from public.student_profiles where id=p_student for update;
 if not found then raise exception 'Unknown student'; end if;
 select coalesce(sum(delta),0) into balance from public.ticket_ledger where student_id=p_student;
 if exists(select 1 from public.ticket_ledger where student_id=p_student and source=p_source and event_id=p_event) then return balance; end if;
 if p_delta=0 or balance+p_delta<0 then raise exception 'Invalid ticket transaction'; end if;
 insert into public.ticket_ledger(student_id,delta,source,event_id) values(p_student,p_delta,p_source,p_event);
 return balance+p_delta;
end $$;
revoke all on function public.change_tickets(uuid,integer,text,uuid) from public,anon,authenticated;
grant execute on function public.change_tickets(uuid,integer,text,uuid) to service_role;
