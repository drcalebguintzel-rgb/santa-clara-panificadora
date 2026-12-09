// Onde o cardápio mora (modelo do painel do Pão De Queijo Café).
// - Com VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no build: Supabase. Quem pode mudar é decidido NO BANCO (RLS em supabase/schema.sql),
//   não aqui: mesmo quem abrir /admin/ e mexer no código do navegador não consegue gravar sem ser admin.
// - Sem elas, rodando em desenvolvimento (npm run dev): modo demonstração com um dono fictício; tudo fica só neste navegador.
// - Sem elas, no site publicado: painel trancado ('off'). Ninguém entra.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { MENU, type Category, type MenuItem } from '@/data/menu';
import { bySort } from '@/lib/catalog';

export type Session = { email: string; name?: string; admin: boolean };

export interface Repo {
  mode: 'supabase' | 'demo' | 'off';
  list(): Promise<MenuItem[]>;
  create(p: MenuItem): Promise<void>;
  update(p: MenuItem): Promise<void>;
  remove(id: string): Promise<void>;
  reorder(ids: string[]): Promise<void>;
  upload(file: Blob, id: string): Promise<string>;
  session(): Promise<Session | null>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  onAuthChange(cb: () => void): () => void;
}

type Row = { id: string; name: string; description: string; price: number | string; unit: string; category: Category; image_url: string; tag: string | null; available: boolean; sort: number };
const fromRow = (r: Row): MenuItem => ({ id: r.id, name: r.name, desc: r.description, price: Number(r.price), unit: r.unit, category: r.category, img: r.image_url || undefined, tag: r.tag ?? undefined, available: r.available, sort: r.sort });
const toRow = (m: MenuItem) => ({ id: m.id, name: m.name, description: m.desc, price: m.price, unit: m.unit, category: m.category, image_url: m.img ?? '', tag: m.tag ?? null, available: m.available !== false, sort: m.sort ?? 0 });

const NO_PERMISSION = 'Sua conta não tem permissão para alterar o cardápio.';

// mensagens do banco em português para o dono
function friendly(e: { code?: string; message?: string; status?: number } | null, fallback: string) {
  if (!e) return new Error(fallback);
  if (e.code === '23505') return new Error('Já existe um item com esse nome ou identificador.');
  if (e.code === '42501' || /row-level security|permission/i.test(e.message ?? '')) return new Error(NO_PERMISSION);
  if (/invalid login credentials/i.test(e.message ?? '')) return new Error('E-mail ou senha errados.');
  if (e.status === 429 || /rate limit|too many/i.test(e.message ?? '')) return new Error('Muitas tentativas. Espere alguns minutos e tente de novo.');
  if (/fetch|network/i.test(e.message ?? '')) return new Error('Sem conexão com o servidor. Confira a internet e tente de novo.');
  return new Error(`${fallback} (${e.message ?? 'erro desconhecido'})`);
}

function supabaseRepo(db: SupabaseClient): Repo {
  return {
    mode: 'supabase',
    async list() {
      const { data, error } = await db.from('products').select('*').order('sort');
      if (error) throw friendly(error, 'Não deu para carregar o cardápio.');
      return (data as Row[]).map(fromRow);
    },
    async create(p) {
      const { error } = await db.from('products').insert(toRow(p));
      if (error) throw friendly(error, 'Não deu para criar o produto.');
    },
    async update(p) {
      const { id, ...rest } = toRow(p);
      const { data, error } = await db.from('products').update(rest).eq('id', id).select('id');
      if (error) throw friendly(error, 'Não deu para salvar.');
      if (!data?.length) throw new Error(NO_PERMISSION); // RLS bloqueia em silêncio
    },
    async remove(id) {
      const { data, error } = await db.from('products').delete().eq('id', id).select('id');
      if (error) throw friendly(error, 'Não deu para excluir.');
      if (!data?.length) throw new Error(NO_PERMISSION);
    },
    async reorder(ids) {
      const results = await Promise.all(ids.map((id, i) => db.from('products').update({ sort: (i + 1) * 10 }).eq('id', id)));
      const err = results.find((r) => r.error)?.error;
      if (err) throw friendly(err, 'Não deu para mudar a ordem.');
    },
    async upload(file, id) {
      const path = `${id}-${Date.now()}.${file.type === 'image/jpeg' ? 'jpg' : 'webp'}`;
      const { error } = await db.storage.from('produtos').upload(path, file, { contentType: file.type || 'image/webp', cacheControl: '31536000', upsert: false });
      if (error) throw friendly(error, 'Não deu para enviar a foto.');
      return db.storage.from('produtos').getPublicUrl(path).data.publicUrl;
    },
    async session() {
      const { data } = await db.auth.getSession();
      const u = data.session?.user;
      if (!u?.email) return null;
      // a tabela admins só devolve linhas para quem é admin (RLS)
      const { data: rows } = await db.from('admins').select('email').limit(1);
      return { email: u.email, admin: !!rows?.length };
    },
    async signIn(email, password) {
      // cadastro público fica DESLIGADO no Supabase: só entra conta criada pelo dono no painel do Supabase
      const { error } = await db.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
      if (error) throw friendly(error, 'Não deu para entrar.');
    },
    async signOut() { await db.auth.signOut(); },
    onAuthChange(cb) {
      const { data } = db.auth.onAuthStateChange(() => cb());
      return () => data.subscription.unsubscribe();
    },
  };
}

// ---------- modo demonstração (só em npm run dev) ----------
// perfil fictício, só existe neste navegador; fora do npm run dev fica vazio (não vai para o site publicado)
export const DEMO_EMAIL = import.meta.env.DEV ? 'dono@exemplo.com' : '', DEMO_PASSWORD = import.meta.env.DEV ? 'demo1234' : '';
const KEY = 'sc-demo-cardapio', SKEY = 'sc-demo-sessao';
const read = <T,>(k: string, init: T): T => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : init; } catch { return init; } };
const write = (k: string, v: unknown) => {
  try { localStorage.setItem(k, JSON.stringify(v)); }
  catch { throw new Error('O navegador ficou sem espaço para o modo demonstração. Use fotos menores ou limpe os dados do site.'); }
};
const seed = () => MENU.map((m, i) => ({ ...m, available: m.available !== false, sort: (i + 1) * 10 }));
const listeners = new Set<() => void>();
const nap = () => new Promise((r) => setTimeout(r, 250)); // simula a rede para o painel se comportar igual

function demoRepo(): Repo {
  const all = (): MenuItem[] => read(KEY, seed());
  return {
    mode: 'demo',
    async list() { await nap(); return [...all()].sort(bySort); },
    async create(p) { await nap(); const a = all(); if (a.some((x) => x.id === p.id)) throw new Error('Já existe um produto com esse identificador.'); write(KEY, [...a, p]); },
    async update(p) { await nap(); write(KEY, all().map((x) => (x.id === p.id ? p : x))); },
    async remove(id) { await nap(); write(KEY, all().filter((x) => x.id !== id)); },
    async reorder(ids) { await nap(); write(KEY, all().map((x) => ({ ...x, sort: (ids.indexOf(x.id) + 1) * 10 || x.sort }))); },
    async upload(file) {
      return new Promise((ok, fail) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => fail(new Error('Não deu para ler a foto.')); r.readAsDataURL(file); });
    },
    async session() { return read<Session | null>(SKEY, null); },
    async signIn(email, password) {
      await nap();
      if (email.trim().toLowerCase() !== DEMO_EMAIL || password !== DEMO_PASSWORD) throw new Error('E-mail ou senha errados.');
      write(SKEY, { email: DEMO_EMAIL, name: 'Dono (demonstração)', admin: true });
      listeners.forEach((f) => f());
    },
    async signOut() { try { localStorage.removeItem(SKEY); } catch { /* sem armazenamento */ } listeners.forEach((f) => f()); },
    onAuthChange(cb) { listeners.add(cb); return () => listeners.delete(cb); },
  };
}

// ---------- trancado (site publicado sem banco) ----------
function offRepo(): Repo {
  const no = async () => { throw new Error('O painel ainda não foi ligado ao banco de dados.'); };
  return { mode: 'off', list: async () => MENU, create: no, update: no, remove: no, reorder: no, upload: no, session: async () => null, signIn: no, signOut: async () => {}, onAuthChange: () => () => {} };
}

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const repo: Repo = url && key ? supabaseRepo(createClient(url, key)) : import.meta.env.DEV ? demoRepo() : offRepo();
