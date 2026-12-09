-- Santa Clara Panificadora & Confeitaria: banco do cardápio do painel /admin/.
-- Rode este arquivo inteiro uma vez no Supabase: painel do projeto → SQL Editor → New query → colar → Run.
-- Pode rodar de novo sem estragar nada (tudo é "if not exists" / "on conflict do nothing").
-- SEGURANÇA: quem pode mudar o cardápio é decidido AQUI (Row Level Security), não no site.
-- Mesmo que alguém abra /admin/ ou mexa no código do navegador, o banco recusa quem não está na tabela admins.

-- ---------- produtos ----------
create table if not exists public.products (
  id          text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text not null check (char_length(name) between 1 and 80),
  description text not null default '' check (char_length(description) <= 240),
  price       numeric(10,2) not null check (price >= 0 and price < 100000),
  unit        text not null default 'unidade' check (char_length(unit) between 1 and 30),
  category    text not null check (category in ('paes', 'confeitaria', 'lanches', 'natal', 'encomendas')),
  image_url   text not null default '' check (char_length(image_url) <= 1000),
  tag         text check (char_length(tag) <= 30),
  available   boolean not null default true,
  sort        integer not null default 0,
  updated_at  timestamptz not null default now(),
  updated_by  text
);

-- quem pode mexer no cardápio (e-mails em minúsculas). Só muda pelo SQL Editor.
create table if not exists public.admins (
  email text primary key check (email = lower(email))
);

-- true quando o usuário logado está na lista de admins
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where email = lower(auth.jwt() ->> 'email'));
$$;

-- carimba data e autor de cada alteração (registro de quem mudou o quê)
create or replace function public.touch_product() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  new.updated_by := auth.jwt() ->> 'email';
  return new;
end $$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before insert or update on public.products
  for each row execute function public.touch_product();

-- ---------- permissões (Row Level Security) ----------
-- Todo mundo lê o cardápio; só admins criam, editam e apagam.
alter table public.products enable row level security;
alter table public.admins   enable row level security;

drop policy if exists "cardapio publico" on public.products;
drop policy if exists "admin cria"       on public.products;
drop policy if exists "admin edita"      on public.products;
drop policy if exists "admin apaga"      on public.products;
drop policy if exists "admin ve admins"  on public.admins;

create policy "cardapio publico" on public.products for select using (true);
create policy "admin cria"  on public.products for insert to authenticated with check (public.is_admin());
create policy "admin edita" on public.products for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin apaga" on public.products for delete to authenticated using (public.is_admin());
-- a lista de admins só é lida por admins e nunca é alterada pelo site
create policy "admin ve admins" on public.admins for select to authenticated using (public.is_admin());
revoke insert, update, delete on public.admins from anon, authenticated;

-- ---------- fotos (Storage) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('produtos', 'produtos', true, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

drop policy if exists "admin envia fotos" on storage.objects;
drop policy if exists "admin troca fotos" on storage.objects;
drop policy if exists "admin apaga fotos" on storage.objects;
create policy "admin envia fotos" on storage.objects for insert to authenticated with check (bucket_id = 'produtos' and public.is_admin());
create policy "admin troca fotos" on storage.objects for update to authenticated using (bucket_id = 'produtos' and public.is_admin());
create policy "admin apaga fotos" on storage.objects for delete to authenticated using (bucket_id = 'produtos' and public.is_admin());

-- ---------- cardápio inicial (o mesmo do site hoje; PREÇOS DE EXEMPLO) ----------
insert into public.products (id, name, description, price, unit, category, image_url, tag, sort) values
  ('pao-frances', 'Pão francês', 'Casquinha crocante e miolo macio.', 1, 'unidade', 'paes', 'img/pao-frances-960.jpg', null, 10),
  ('pao-de-queijo', 'Pão de queijo', 'Macio por dentro, dourado por fora.', 3.5, 'unidade', 'paes', 'img/pao-de-queijo-960.webp', null, 20),
  ('pao-caseiro', 'Pão caseiro', 'Massa fofinha, pra fatiar em casa.', 12, 'unidade', 'paes', 'img/pao-caseiro-960.jpg', null, 30),
  ('cuca', 'Cuca de banana', 'Com farofa doce por cima.', 18, 'unidade', 'paes', 'img/cuca-960.jpg', null, 40),
  ('coxinha', 'Coxinha', 'De frango com catupiry.', 7, 'unidade', 'paes', 'img/coxinha-960.jpg', null, 50),
  ('fatia-bolo', 'Fatia de bolo', 'Sabor do dia na vitrine.', 10, 'fatia', 'confeitaria', 'img/fatia-bolo-960.jpg', null, 60),
  ('red-velvet', 'Red velvet', 'Massa aveludada com creme de cream cheese.', 14, 'fatia', 'confeitaria', 'img/red-velvet-960.webp', null, 70),
  ('cheesecake', 'Cheesecake', 'Com calda de frutas vermelhas.', 14, 'fatia', 'confeitaria', 'img/cheesecake-960.webp', null, 80),
  ('tortinha', 'Tortinha de frutas', 'Massa amanteigada e creme.', 12, 'unidade', 'confeitaria', 'img/tortinha-960.webp', null, 90),
  ('sonho', 'Sonho', 'Recheado de creme e polvilhado de açúcar.', 7, 'unidade', 'confeitaria', 'img/sonho-960.jpg', null, 100),
  ('cafe', 'Café coado', 'Passado na hora.', 4, 'xícara', 'lanches', 'img/espresso-960.webp', null, 110),
  ('cappuccino', 'Cappuccino', 'Espresso, leite vaporizado e cacau.', 9, 'xícara', 'lanches', 'img/cappuccino-960.webp', null, 120),
  ('croissant', 'Croissant', 'Folhado na manteiga.', 8, 'unidade', 'lanches', 'img/cappuccino-croissant.jpg', null, 130),
  ('misto', 'Misto quente', 'No pão francês, na chapa.', 9, 'unidade', 'lanches', 'img/misto-960.jpg', null, 140),
  ('omelete', 'Omelete', 'Com queijo, tomate e ervas.', 18, 'prato', 'lanches', 'img/omelete.jpg', null, 150),
  ('bolo-decorado', 'Bolo decorado', 'Massa, recheio e decoração do seu jeito.', 75, 'kg', 'encomendas', 'img/bolo-decorado-960.jpg', 'Por encomenda', 160),
  ('salgados-cento', 'Salgados para festa', 'Coxinha, risoles, bolinha de queijo e mais.', 85, 'cento', 'encomendas', 'img/salgados-cento-960.jpg', 'Por encomenda', 170),
  ('docinhos-cento', 'Docinhos', 'Brigadeiro, beijinho, bicho de pé.', 90, 'cento', 'encomendas', 'img/docinhos-cento-960.jpg', 'Por encomenda', 180),
  ('cesta-cafe', 'Cesta de café da manhã', 'Pães, bolo, frios, frutas e suco. Ótima pra presentear.', 149, 'cesta', 'encomendas', '', 'Presente', 190),
  ('kit-festa', 'Kit festa', '100 salgados, 100 docinhos e bolo de 2 kg.', 260, 'kit', 'encomendas', '', 'Economize', 200),
  ('cafe-empresa', 'Café da manhã para empresa', 'Pães, bolo, salgados, café e suco. Mínimo de 10 pessoas.', 25, 'pessoa', 'encomendas', '', null, 210),
  ('torta-inteira', 'Torta inteira', 'Cheesecake, red velvet ou de frutas.', 95, 'inteira', 'encomendas', 'img/torta-inteira-960.jpg', 'Por encomenda', 220),
  ('panetone', 'Panetone', 'Massa macia com frutas cristalizadas e uva-passa.', 45, '500 g', 'natal', 'img/panetone-960.jpg', 'Natal', 230),
  ('chocotone', 'Chocotone', 'A mesma massa, com gotas de chocolate.', 48, '500 g', 'natal', '', 'Natal', 240),
  ('rabanada', 'Rabanada', 'Frita na hora, com açúcar e canela.', 40, 'dúzia', 'natal', 'img/rabanada-960.jpg', null, 250),
  ('pao-natal', 'Pão de Natal', 'Pão doce com frutas e açúcar, pra mesa da ceia.', 35, 'unidade', 'natal', 'img/pao-natal-960.jpg', null, 260),
  ('torta-nozes', 'Torta de nozes', 'Massa amanteigada, creme e nozes. Serve 12 pessoas.', 120, 'inteira', 'natal', 'img/torta-nozes-960.jpg', 'Ceia', 270),
  ('kit-ceia', 'Kit ceia', 'Panetone, pão de Natal, torta de nozes e 50 salgados.', 230, 'kit', 'natal', 'img/kit-ceia-960.jpg', 'Economize', 280)
on conflict (id) do nothing;

-- ---------- quem administra ----------
-- 1) Crie o login do dono em Authentication → Users → Add user (e-mail + senha forte, "Auto Confirm User").
-- 2) Troque pelo mesmo e-mail (em minúsculas) e rode só esta linha:
-- insert into public.admins (email) values ('email-do-dono@exemplo.com') on conflict do nothing;
-- Para tirar o acesso de alguém, remova a linha do e-mail na tabela admins (Table Editor).
