// Regras do cadastro de produtos, sem React e sem banco: testadas em catalog.test.ts.
// Os mesmos limites estão no banco (supabase/schema.sql); aqui é para avisar o dono antes de salvar.
import type { Category, MenuItem } from '../data/menu.ts';

export const CATEGORY_IDS: Category[] = ['paes', 'confeitaria', 'lanches', 'natal', 'encomendas'];
export const UNITS = ['unidade', 'fatia', 'xícara', 'prato', 'inteira', 'kit', 'kg', '500 g', 'dúzia', 'cento', 'cesta', 'pessoa'];

// "Pão de Queijo Recheado!" -> "pao-de-queijo-recheado"
export function slugify(name: string) {
  return name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');
}

// id único: se "pao-de-queijo" já existe, vira "pao-de-queijo-2"
export function uniqueId(name: string, taken: string[]) {
  const base = slugify(name) || 'produto';
  let id = base, n = 2;
  while (taken.includes(id)) id = `${base}-${n++}`;
  return id;
}

// aceita "12", "12,5", "12,50", "R$ 1.234,90"; devolve null quando não dá para ler
export function parsePrice(raw: string): number | null {
  const s = raw.replace(/R\$|\s/g, '');
  if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+([.,]\d{1,2})?$/.test(s)) return null;
  const n = Number(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s);
  return Number.isFinite(n) && n < 100000 ? Math.round(n * 100) / 100 : null;
}

export const priceInput = (n: number) => n.toFixed(2).replace('.', ',');

// endereços de foto aceitos: as do próprio site (img/...), as enviadas ao Storage (https) e, no modo demonstração, data:image
export const safeImage = (u: string) => /^(img\/[\w.-]+|https:\/\/\S+|data:image\/(webp|jpeg|png);base64,[\w+/=]+)$/.test(u);

export type Draft = { name: string; desc: string; price: string; unit: string; category: Category; tag: string; img: string; available: boolean };
export type DraftErrors = Partial<Record<keyof Draft, string>>;

export function validate(d: Draft): DraftErrors {
  const e: DraftErrors = {};
  const name = d.name.trim();
  if (!name) e.name = 'Dê um nome ao produto.';
  else if (name.length > 80) e.name = 'Nome muito longo (máximo 80 letras).';
  if (d.desc.trim().length > 240) e.desc = 'Descrição muito longa (máximo 240 letras).';
  const p = parsePrice(d.price);
  if (p === null) e.price = 'Preço inválido. Use, por exemplo, 12,50.';
  if (!d.unit.trim()) e.unit = 'Diga como é vendido (unidade, fatia…).';
  else if (d.unit.trim().length > 30) e.unit = 'Máximo 30 letras.';
  if (!CATEGORY_IDS.includes(d.category)) e.category = 'Escolha uma categoria.';
  if (d.tag.trim().length > 30) e.tag = 'Etiqueta curta: máximo 30 letras.';
  // sem foto vale: o site mostra a foto da categoria
  if (d.img && !safeImage(d.img)) e.img = 'Endereço de foto não aceito.';
  return e;
}

export const toDraft = (m: MenuItem): Draft => ({
  name: m.name, desc: m.desc, price: priceInput(m.price), unit: m.unit, category: m.category,
  tag: m.tag ?? '', img: m.img ?? '', available: m.available !== false,
});

export const fromDraft = (d: Draft, id: string, sort: number): MenuItem => ({
  id, name: d.name.trim(), desc: d.desc.trim(), price: parsePrice(d.price) ?? 0, unit: d.unit.trim(),
  category: d.category, img: d.img || undefined, tag: d.tag.trim() || undefined, available: d.available, sort,
});

export const bySort = (a: MenuItem, b: MenuItem) => (a.sort ?? 0) - (b.sort ?? 0);
