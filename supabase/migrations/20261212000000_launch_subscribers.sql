-- Inscrições para o aviso de lançamento.
create table public.launch_subscribers (
  id           bigint generated always as identity primary key,
  email        text not null unique
               check (char_length(email) <= 254
                      and email = lower(email)
                      and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  consent_text text not null,
  consented_at timestamptz not null default now()
);

-- RLS ligado e sem políticas: visitantes não leem nem escrevem na tabela.
alter table public.launch_subscribers enable row level security;
revoke all on table public.launch_subscribers from anon, authenticated;

-- Única operação permitida aos visitantes.
create function public.subscribe_to_launch(p_email text, p_consent boolean, p_website text default '')
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(regexp_replace(coalesce(p_email, ''), '[[:space:]]+', '', 'g'));
begin
  if coalesce(p_website, '') <> '' then
    raise exception 'pedido recusado' using errcode = '22023';
  end if;
  if p_consent is not true then
    raise exception 'consentimento obrigatorio' using errcode = '22023';
  end if;
  if char_length(v_email) > 254
     or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'email invalido' using errcode = '22023';
  end if;

  insert into public.launch_subscribers (email, consent_text)
  values (v_email, 'Autorizo a Nzila a guardar o meu email para o aviso de lançamento.')
  on conflict (email) do nothing;

  -- Mesma resposta para email novo ou repetido.
  return true;
end;
$$;

revoke all on function public.subscribe_to_launch(text, boolean, text) from public;
grant execute on function public.subscribe_to_launch(text, boolean, text) to anon, authenticated;
