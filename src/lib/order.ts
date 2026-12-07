// Monta o pedido que vai para o WhatsApp. Puro, sem React: testado em order.test.ts.
import type { Category, MenuItem } from '../data/menu.ts';

export type Cart = Record<string, number>; // id do item -> quantidade

export type OrderInfo = {
  name: string;
  mode: 'retirada' | 'entrega';
  date: string; // AAAA-MM-DD do <input type="date">; obrigatório quando tem encomenda
  time: string;
  address: string;
  district: string;
  reference: string;
  payment: 'pix' | 'cartao' | 'dinheiro';
  change: string;
  notes: string;
};

export const EMPTY_INFO: OrderInfo = { name: '', mode: 'retirada', date: '', time: '', address: '', district: '', reference: '', payment: 'pix', change: '', notes: '' };

export const PHONE = '5544998739950';
export const ADDRESS = 'Av. Thomaz Luiz Zeballos, 1010';

export const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function lines(cart: Cart, menu: MenuItem[]) {
  return menu.filter((m) => m.available !== false && (cart[m.id] ?? 0) > 0).map((m) => ({ item: m, qty: cart[m.id], subtotal: m.price * cart[m.id] }));
}

export const total = (cart: Cart, menu: MenuItem[]) => lines(cart, menu).reduce((s, l) => s + l.subtotal, 0);
export const count = (cart: Cart, menu: MenuItem[]) => lines(cart, menu).reduce((s, l) => s + l.qty, 0);
// itens feitos sob encomenda: pedem data e nunca entram nas sugestões do carrinho
const BY_DATE: Category[] = ['natal', 'encomendas'];
export const hasOrder = (cart: Cart, menu: MenuItem[]) => lines(cart, menu).some((l) => BY_DATE.includes(l.item.category));

// "pra acompanhar" no carrinho: um item de cada tipo que ainda falta, depois o resto; nunca encomenda nem esgotado
export function suggest(cart: Cart, menu: MenuItem[], max = 3): MenuItem[] {
  const pool = menu.filter((m) => m.available !== false && !BY_DATE.includes(m.category) && !((cart[m.id] ?? 0) > 0));
  const have = new Set(lines(cart, menu).map((l) => l.item.category));
  const firsts = (['paes', 'lanches', 'confeitaria'] as Category[]).filter((c) => !have.has(c))
    .map((c) => pool.find((m) => m.category === c)).filter((m): m is MenuItem => !!m);
  return [...firsts, ...pool.filter((m) => !firsts.includes(m))].slice(0, max);
}

// campos obrigatórios; devolve as mensagens de erro por campo
export function validate(info: OrderInfo, needsDate: boolean): Partial<Record<keyof OrderInfo, string>> {
  const e: Partial<Record<keyof OrderInfo, string>> = {};
  if (!info.name.trim()) e.name = 'Diz seu nome pra gente chamar.';
  if (needsDate && !info.date) e.date = 'Pra que dia é a encomenda?';
  if (info.mode === 'entrega' && !info.address.trim()) e.address = 'Precisa da rua e do número.';
  if (info.mode === 'entrega' && !info.district.trim()) e.district = 'Qual o bairro?';
  return e;
}

const SECTION: Record<Category, string> = { paes: 'PÃES E SALGADOS', confeitaria: 'CONFEITARIA', lanches: 'CAFÉ E LANCHES', natal: 'NATAL', encomendas: 'ENCOMENDAS' };
const PAY = { pix: 'Pix', cartao: 'Cartão', dinheiro: 'Dinheiro' };
const clean = (s: string) => s.trim().replace(/\s+/g, ' ');
const dmy = (iso: string) => iso.split('-').reverse().join('/');

// Texto organizado por seção (pães, confeitaria, lanches, natal, encomendas) para quem separa o pedido.
export function message(cart: Cart, menu: MenuItem[], info: OrderInfo) {
  const ls = lines(cart, menu);
  const out: string[] = ['*NOVO PEDIDO · Santa Clara Panificadora*', ''];
  out.push(`*Cliente:* ${clean(info.name)}`);
  if (info.date) out.push(`*Para o dia:* ${dmy(info.date)}${clean(info.time) ? ` às ${clean(info.time)}` : ''}`);
  if (info.mode === 'retirada') {
    out.push(`*Retirada na loja:* ${ADDRESS}`);
    if (!info.date && clean(info.time)) out.push(`*Horário:* ${clean(info.time)}`);
  } else {
    out.push('*Entrega:*');
    out.push(`${clean(info.address)} · ${clean(info.district)}`);
    if (clean(info.reference)) out.push(`Ref.: ${clean(info.reference)}`);
  }
  out.push(`*Pagamento:* ${PAY[info.payment]}${info.payment === 'dinheiro' && clean(info.change) ? ` (troco para ${clean(info.change)})` : ''}`);
  for (const cat of Object.keys(SECTION) as Category[]) {
    const group = ls.filter((l) => l.item.category === cat);
    if (!group.length) continue;
    out.push('', `*${SECTION[cat]}*`);
    for (const l of group) out.push(`${l.qty}x ${l.item.name} (${l.item.unit}) — ${brl(l.subtotal)}`);
  }
  out.push('', `*Total estimado: ${brl(total(cart, menu))}*${info.mode === 'entrega' ? ' + entrega' : ''}`);
  if (clean(info.notes)) out.push('', `*Obs.:* ${clean(info.notes)}`);
  return out.join('\n');
}

export const waLink = (text = '') => `https://wa.me/${PHONE}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
