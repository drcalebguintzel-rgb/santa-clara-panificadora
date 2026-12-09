// Cardápio da Santa Clara. ITENS E PREÇOS DE EXEMPLO: trocar pelos reais quando o dono passar a lista.

export type Category = 'paes' | 'confeitaria' | 'lanches' | 'natal' | 'encomendas';

// Natal: seção, faixa no topo e link do menu somem sozinhos depois de `fim`. DATAS DE EXEMPLO: confirmar com o dono.
export const NATAL = { pedidosAte: '20/12', retiradaAte: '24/12', fim: '2026-12-26T00:00:00-03:00' };
export const natalAberto = (now = new Date()) => now < new Date(NATAL.fim);

export type MenuItem = {
  id: string;
  name: string;
  desc: string;
  price: number; // em reais
  unit: string; // aparece ao lado do preço
  category: Category;
  tag?: string;
  available?: boolean; // false: aparece como "Esgotado" e não entra no carrinho
  img?: string; // foto que aparece no topo da coluna ao passar o mouse; sem foto fica a da categoria
  sort?: number; // ordem no cardápio (o painel muda); sem ela vale a ordem desta lista
};

// img: foto do topo da coluna do cardápio
export const CATEGORIES: { id: Category; label: string; img: string }[] = [
  { id: 'paes', label: 'Pães e salgados', img: 'img/pao-de-queijo-960.webp' },
  { id: 'confeitaria', label: 'Confeitaria', img: 'img/red-velvet-960.webp' },
  { id: 'lanches', label: 'Café e lanches', img: 'img/omelete.jpg' },
  { id: 'natal', label: 'Natal', img: 'img/panetone-960.jpg' },
  { id: 'encomendas', label: 'Encomendas', img: 'img/cheesecake-960.webp' },
];

export const MENU: MenuItem[] = [
  { id: 'pao-frances', name: 'Pão francês', desc: 'Casquinha crocante e miolo macio.', price: 1, unit: 'unidade', category: 'paes', img: 'img/pao-frances-960.jpg' },
  { id: 'pao-de-queijo', name: 'Pão de queijo', desc: 'Macio por dentro, dourado por fora.', price: 3.5, unit: 'unidade', category: 'paes', img: 'img/pao-de-queijo-960.webp' },
  { id: 'pao-caseiro', name: 'Pão caseiro', desc: 'Massa fofinha, pra fatiar em casa.', price: 12, unit: 'unidade', category: 'paes', img: 'img/pao-caseiro-960.jpg' },
  { id: 'cuca', name: 'Cuca de banana', desc: 'Com farofa doce por cima.', price: 18, unit: 'unidade', category: 'paes', img: 'img/cuca-960.jpg' },
  { id: 'coxinha', name: 'Coxinha', desc: 'De frango com catupiry.', price: 7, unit: 'unidade', category: 'paes', img: 'img/coxinha-960.jpg' },

  { id: 'fatia-bolo', name: 'Fatia de bolo', desc: 'Sabor do dia na vitrine.', price: 10, unit: 'fatia', category: 'confeitaria', img: 'img/fatia-bolo-960.jpg' },
  { id: 'red-velvet', name: 'Red velvet', desc: 'Massa aveludada com creme de cream cheese.', price: 14, unit: 'fatia', category: 'confeitaria', img: 'img/red-velvet-960.webp' },
  { id: 'cheesecake', name: 'Cheesecake', desc: 'Com calda de frutas vermelhas.', price: 14, unit: 'fatia', category: 'confeitaria', img: 'img/cheesecake-960.webp' },
  { id: 'tortinha', name: 'Tortinha de frutas', desc: 'Massa amanteigada e creme.', price: 12, unit: 'unidade', category: 'confeitaria', img: 'img/tortinha-960.webp' },
  { id: 'sonho', name: 'Sonho', desc: 'Recheado de creme e polvilhado de açúcar.', price: 7, unit: 'unidade', category: 'confeitaria', img: 'img/sonho-960.jpg' },

  { id: 'cafe', name: 'Café coado', desc: 'Passado na hora.', price: 4, unit: 'xícara', category: 'lanches', img: 'img/espresso-960.webp' },
  { id: 'cappuccino', name: 'Cappuccino', desc: 'Espresso, leite vaporizado e cacau.', price: 9, unit: 'xícara', category: 'lanches', img: 'img/cappuccino-960.webp' },
  { id: 'croissant', name: 'Croissant', desc: 'Folhado na manteiga.', price: 8, unit: 'unidade', category: 'lanches', img: 'img/cappuccino-croissant.jpg' },
  { id: 'misto', name: 'Misto quente', desc: 'No pão francês, na chapa.', price: 9, unit: 'unidade', category: 'lanches', img: 'img/misto-960.jpg' },
  { id: 'omelete', name: 'Omelete', desc: 'Com queijo, tomate e ervas.', price: 18, unit: 'prato', category: 'lanches', img: 'img/omelete.jpg' },

  { id: 'bolo-decorado', name: 'Bolo decorado', desc: 'Massa, recheio e decoração do seu jeito.', price: 75, unit: 'kg', category: 'encomendas', tag: 'Por encomenda', img: 'img/bolo-decorado-960.jpg' },
  { id: 'salgados-cento', name: 'Salgados para festa', desc: 'Coxinha, risoles, bolinha de queijo e mais.', price: 85, unit: 'cento', category: 'encomendas', tag: 'Por encomenda', img: 'img/salgados-cento-960.jpg' },
  { id: 'docinhos-cento', name: 'Docinhos', desc: 'Brigadeiro, beijinho, bicho de pé.', price: 90, unit: 'cento', category: 'encomendas', tag: 'Por encomenda', img: 'img/docinhos-cento-960.jpg' },
  { id: 'cesta-cafe', name: 'Cesta de café da manhã', desc: 'Pães, bolo, frios, frutas e suco. Ótima pra presentear.', price: 149, unit: 'cesta', category: 'encomendas', tag: 'Presente' },
  { id: 'kit-festa', name: 'Kit festa', desc: '100 salgados, 100 docinhos e bolo de 2 kg.', price: 260, unit: 'kit', category: 'encomendas', tag: 'Economize' },
  { id: 'cafe-empresa', name: 'Café da manhã para empresa', desc: 'Pães, bolo, salgados, café e suco. Mínimo de 10 pessoas.', price: 25, unit: 'pessoa', category: 'encomendas' },
  { id: 'torta-inteira', name: 'Torta inteira', desc: 'Cheesecake, red velvet ou de frutas.', price: 95, unit: 'inteira', category: 'encomendas', tag: 'Por encomenda', img: 'img/torta-inteira-960.jpg' },

  { id: 'panetone', name: 'Panetone', desc: 'Massa macia com frutas cristalizadas e uva-passa.', price: 45, unit: '500 g', category: 'natal', tag: 'Natal', img: 'img/panetone-960.jpg' },
  { id: 'chocotone', name: 'Chocotone', desc: 'A mesma massa, com gotas de chocolate.', price: 48, unit: '500 g', category: 'natal', tag: 'Natal' },
  { id: 'rabanada', name: 'Rabanada', desc: 'Frita na hora, com açúcar e canela.', price: 40, unit: 'dúzia', category: 'natal', img: 'img/rabanada-960.jpg' },
  { id: 'pao-natal', name: 'Pão de Natal', desc: 'Pão doce com frutas e açúcar, pra mesa da ceia.', price: 35, unit: 'unidade', category: 'natal', img: 'img/pao-natal-960.jpg' },
  { id: 'torta-nozes', name: 'Torta de nozes', desc: 'Massa amanteigada, creme e nozes. Serve 12 pessoas.', price: 120, unit: 'inteira', category: 'natal', tag: 'Ceia', img: 'img/torta-nozes-960.jpg' },
  { id: 'kit-ceia', name: 'Kit ceia', desc: 'Panetone, pão de Natal, torta de nozes e 50 salgados.', price: 230, unit: 'kit', category: 'natal', tag: 'Economize', img: 'img/kit-ceia-960.jpg' },
];
