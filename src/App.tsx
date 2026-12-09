import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, ArrowUpRight, CakeSlice, Clock, Mail, MapPin, MessageCircle, Phone, ShoppingBag, Wheat } from 'lucide-react';
import { CakeStory } from '@/components/CakeStory';
import { CartDrawer } from '@/components/CartDrawer';
import { HowTo } from '@/components/HowTo';
import { POLICIES, Policy, forgetDevice, isPolicy, type PolicyKey } from '@/components/Policies';
import { EMPRESA } from '@/data/empresa';
import { Column } from '@/components/Menu';
import { MENU, NATAL, natalAberto, type MenuItem } from '@/data/menu';
import { hideBoot } from '@/lib/boot';
import { SCHEDULE, hhmm, status } from '@/lib/hours';
import { group, inView, maskWord, moved, rise, unveil } from '@/lib/motion';
import { jumpTo, startSmoothScroll } from '@/lib/smooth';
import { ADDRESS, EMPTY_INFO, brl, count, total, waLink, type Cart, type OrderInfo } from '@/lib/order';

// variantes fixas fora do componente: o App re-renderiza a cada mudança no carrinho
const stagger12 = group(.12);
const stagger10 = group(.1);
const stagger15 = group(.15);
const stagger08 = group(.08);
const stagger06 = group(.06);
const heroIn = group(.14, .25); // começa enquanto a cortina do carregamento sobe

// bloco de produto sobe só com o mouse mexendo (classe direto no DOM pra não re-renderizar a página)
const lift = {
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => { if (moved(e)) e.currentTarget.classList.add('lift'); },
  onPointerLeave: (e: React.PointerEvent<HTMLElement>) => { if (e.currentTarget.classList.contains('lift')) e.currentTarget.classList.remove('lift'); },
};

const { tel: TEL, telHref: TEL_HREF, whatsapp: WA_TEXT, email: EMAIL, facebook: FACEBOOK } = EMPRESA;
const MAP_Q = encodeURIComponent(`${ADDRESS}, Guaíra - PR`);

const CREDITS: [string, string, string][] = [
  ['Jonathan Wilkins', 'P%C3%A3o_de_Queijo_-_cheese_bread.jpg', 'CC BY-SA 3.0'],
  ['Kimberly Mace', 'Cake_red_velvet.jpg', 'CC BY-SA 3.0'],
  ['Martin van Dam', 'Cheesecake_with_slice_cut_out.jpg', 'CC BY 2.0'],
  ['stu_spivack', 'Citrus_meringue_tart_with_berries.jpg', 'CC BY-SA 2.0'],
  ['Jubair1985', 'Espresso_Coffee_01.jpg', 'CC0'],
  ['TricksterWildcat', 'Cappuccino_and_cookie.jpg', 'CC BY-SA 4.0'],
  ['Gabriel Del Cima', 'P%C3%A3o_franc%C3%AAs_carioca.jpg', 'CC BY-SA 4.0'],
  ['Daniel J. Layton', 'Homemade_potato_bread%2C_half.jpg', 'CC BY-SA 3.0'],
  ['Anja Osenberg', 'Streusel_cake.jpg', 'CC0'],
  ['Sintegrity', 'Coxinha_-_iguaria_brasileira_01.jpg', 'CC BY-SA 4.0'],
  ['Daria Yakovleva', 'Piece_of_chocolate_cake_on_a_white_plate_decorated_with_chocolate_sauce.jpg', 'CC0'],
  ['Gabriel Del Cima', 'O_doce_sonho_carioca.jpg', 'CC BY-SA 4.0'],
  ['24 WA GN 24', 'Grilled_ham_and_cheese_sandwich.jpg', 'CC BY-SA 3.0'],
  ['Horacio Cambeiro', 'Birthday_Cake_(decorated).jpg', 'CC BY 3.0'],
  ['Horacio Cambeiro', 'Coxinhas_made_in_Puerto_Iguaz%C3%BA%2C_Misiones%2C_Argentina.jpg', 'CC BY-SA 3.0'],
  ['Keijuu', 'Brigadeiros_decorados.jpg', 'CC BY-SA 4.0'],
  ['Garry Knight', 'Fruit_tart_with_kiwi%2C_peach%2C_and_raspberry.jpg', 'CC BY-SA 2.0'],
  ['N i c o l a', 'Panettone_-_Nicolettone_2017_-_IMG_7085_(31752542285).jpg', 'CC BY 2.0'],
  ['Juan Emilio Prades Bel', 'Panettone_italiano._Pan_dulce_de_Navidad.jpg', 'CC BY 4.0'],
  ['Ocdp', 'French_toast_001.jpg', 'CC0'],
  ['Horacio Cambeiro', 'Stollen_tradicional%2C_pan_dulce_alem%C3%A1n_de_Navidad_hecho_en_Capiov%C3%AD%2C_Misiones%2C_Argentina.jpg', 'CC BY-SA 3.0'],
  ['Roundhere44', 'Walnut_Pie.jpg', 'CC0'],
];

// categorias em círculo na capa (estilo Atlas)
const CATS = [
  { label: 'Pães', img: 'img/pao-frances-960.jpg', href: '#cardapio' },
  { label: 'Confeitaria', img: 'img/red-velvet-960.webp', href: '#cardapio' },
  { label: 'Café', img: 'img/cappuccino-960.webp', href: '#cardapio' },
  { label: 'Encomendas', img: 'img/bolo-decorado-960.jpg', href: '#encomendas' },
];

// seta dentro de um círculo, no fim dos botões pílula
const Arrow = () => <i className="arr" aria-hidden><ArrowRight size={16} /></i>;

// selo redondo girando devagar, com o "Sc" do logo no meio
function Seal() {
  return (
    <svg className="seal" viewBox="0 0 120 120" aria-hidden>
      <defs><path id="seal-c" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" /></defs>
      <circle cx="60" cy="60" r="58" className="seal-bg" />
      <g className="seal-ring"><text><textPath href="#seal-c">SANTA CLARA · PANIFICADORA · CONFEITARIA ·</textPath></text></g>
      <circle cx="60" cy="60" r="27" className="seal-in" />
      <text x="60" y="70" textAnchor="middle" className="seal-sc">Sc</text>
    </svg>
  );
}

// faixa logo abaixo da capa
const PERKS = [
  { Icon: Wheat, title: 'Da padaria pra sua mesa', text: 'Pães, cucas, salgados e confeitaria.' },
  { Icon: CakeSlice, title: 'Encomendas com data marcada', text: 'Bolos, tortas, salgados e docinhos para festas.' },
  { Icon: MessageCircle, title: 'Pedido pelo WhatsApp', text: 'Monte aqui no site e envie pronto, sem ligar.' },
  { Icon: MapPin, title: 'Fácil de chegar', text: `${ADDRESS} · Guaíra-PR.` },
];

// mosaico de fotos (a 1ª é a grande)
const GALLERY: [string, string][] = [
  ['torta-inteira-960.jpg', 'Torta de frutas'],
  ['pao-frances-960.jpg', 'Pão francês'],
  ['docinhos-cento-960.jpg', 'Docinhos'],
  ['sonho-960.jpg', 'Sonho'],
  ['salgados-cento-960.jpg', 'Salgados'],
];

// carrinho e dados do pedido ficam só neste aparelho
function usePersist<T extends object>(key: string, init: T) {
  const [v, setV] = useState<T>(() => { try { const r = localStorage.getItem(key); return r ? { ...init, ...JSON.parse(r) } : init; } catch { return init; } });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* sem armazenamento: segue sem salvar */ } }, [key, v]);
  return [v, setV] as const;
}

// "Segunda a sábado: 6h30 às 19h" a partir da tabela de horários (dias seguidos iguais viram um só)
const DAY = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
function hoursList() {
  const out: { days: string; hours: string }[] = [];
  let start = 1;
  const order = [1, 2, 3, 4, 5, 6, 0];
  order.forEach((d, i) => {
    const next = order[i + 1];
    if (next !== undefined && JSON.stringify(SCHEDULE[next]) === JSON.stringify(SCHEDULE[d])) return;
    const s = SCHEDULE[d];
    out.push({ days: start === d ? DAY[d] : `${DAY[start]} a ${DAY[d].toLowerCase()}`, hours: s ? `${hhmm(s[0])} às ${hhmm(s[1])}` : 'Fechado' });
    if (next !== undefined) start = next;
  });
  return out;
}

function Logo({ small }: { small?: boolean }) {
  return (
    <a href="#top" className={`logo ${small ? 'sm' : ''}`} aria-label="Santa Clara Panificadora & Confeitaria, início">
      <span className="logo-mark" aria-hidden>Sc</span>
      <span className="logo-word"><b>Santa Clara</b><small>Panificadora &amp; Confeitaria</small></span>
    </a>
  );
}

// texto por máscara: as palavras sobem de dentro da linha; o pai (variants "show") dispara
function MaskText({ text }: { text: string }) {
  // o espaço fica fora da janela: dentro de um inline-block ele some
  return <>{text.split(' ').map((w, i) => <Fragment key={i}>{i > 0 && ' '}<span className="mask"><motion.span variants={maskWord}>{w}</motion.span></span></Fragment>)}</>;
}

function Title({ script, children, light }: { script: string; children: string; light?: boolean }) {
  return (
    <motion.header className={`stitle ${light ? 'light' : ''}`} variants={stagger12} {...inView}>
      <motion.p className="script" variants={rise}>{script}</motion.p>
      <motion.h2 variants={stagger06}><MaskText text={children} /></motion.h2>
    </motion.header>
  );
}

// aviso de privacidade na 1ª visita (não há cookies de rastreamento pra aceitar; só informa e leva à política)
function PrivacyNotice() {
  const [show, setShow] = useState(() => { try { return !localStorage.getItem('sc-aviso'); } catch { return false; } });
  const ok = () => { try { localStorage.setItem('sc-aviso', '1'); } catch { /* sem armazenamento */ } setShow(false); };
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="notice" role="region" aria-label="Aviso de privacidade" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}>
          <p>Este site não usa cookies de rastreamento. O carrinho fica só no seu aparelho e o mapa do Google só carrega se você pedir. <a href="#privacidade">Política de privacidade</a></p>
          <button type="button" className="btn oak" onClick={ok}>Entendi</button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// rota atual: uma das políticas (#privacidade...) ou o site (null)
// sem decodeURIComponent: um link com "#%" lançava URIError e deixava a página em branco; os nomes das políticas são ASCII
const pageOf = (): PolicyKey | null => { const h = location.hash.slice(1); return isPolicy(h) ? h : null; };

export default function App() {
  const [cart, setCart] = usePersist<Cart>('sc-cart', {});
  const [info, setInfo] = usePersist<OrderInfo>('sc-info', EMPTY_INFO);
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(status());
  useEffect(() => { const t = setInterval(() => setNow(status()), 30_000); return () => clearInterval(t); }, []);

  const add = (id: string) => setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
  const sub = (id: string) => setCart((c) => { const q = (c[id] ?? 0) - 1; const n = { ...c }; if (q > 0) n[id] = q; else delete n[id]; return n; });
  const remove = (id: string) => setCart((c) => { const n = { ...c }; delete n[id]; return n; });
  const close = useCallback(() => setOpen(false), []);
  // cardápio: começa com o do código e troca pelo do banco quando chega (o painel muda lá). Banco fora do ar: fica o do código.
  const [menu, setMenu] = useState<MenuItem[]>(MENU);
  useEffect(() => {
    let alive = true;
    import('@/lib/repo').then(({ repo }) => (repo.mode === 'off' ? null : repo.list()))
      .then((m) => { if (alive && m?.length) setMenu(m); })
      .catch(() => { /* sem banco: segue com o cardápio do código */ });
    return () => { alive = false; };
  }, []);
  const n = count(cart, menu);
  // foto da capa desce mais devagar que a página (parallax); desligado com "reduzir movimento"
  const calm = useReducedMotion();
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 800], [0, calm ? 0 : 90]);
  // capa só anima quando a tela de carregamento sai (index.html + lib/boot.ts)
  const [ready, setReady] = useState(false);
  const natal = natalAberto();
  useEffect(() => { hideBoot().then(() => setReady(true)); }, []);
  useEffect(() => startSmoothScroll(), []);
  const [mapOn, setMapOn] = useState(false);

  // políticas abrem no lugar do site com view transition (navegador sem suporte: troca direto)
  const [page, setPage] = useState(pageOf);
  const pageRef = useRef(page);
  useEffect(() => {
    const onHash = () => {
      const next = pageOf();
      if (next === pageRef.current) return; // âncora dentro da mesma tela: o navegador rola sozinho
      pageRef.current = next;
      const swap = () => flushSync(() => setPage(next));
      const done = () => jumpTo(next ? null : document.getElementById(location.hash.slice(1)));
      if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const vt = document.startViewTransition(swap); vt.ready.catch(() => {}); vt.updateCallbackDone.then(done); } // transição pulada não é erro
      else { swap(); done(); }
    };
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  return (
    <>
      <a className="skip" href="#cardapio">Pular para o cardápio</a>
      {natal && <a className="promo" href="#natal">Encomendas de Natal abertas · peça até {NATAL.pedidosAte} <ArrowUpRight size={15} aria-hidden /></a>}
      <header className="top" id="top">
        <div className="wrap top-bar">
          <Logo />
          <nav className="nav" aria-label="Seções">
            {natal && <a href="#natal" className="nav-natal">Natal</a>}
            <a href="#produtos">Produtos</a><a href="#cardapio">Cardápio</a><a href="#encomendas">Encomendas</a><a href="#contato">Contato</a>
          </nav>
          <div className="top-right">
            <button className="cart-btn" onClick={() => setOpen(true)} aria-label={`Abrir carrinho, ${n} ${n === 1 ? 'item' : 'itens'}`}>
              <ShoppingBag size={20} />
              <AnimatePresence>{n > 0 && <motion.b key={n} initial={{ scale: .4 }} animate={{ scale: 1 }}>{n}</motion.b>}</AnimatePresence>
            </button>
            <a className="btn pill top-cta" href="#cardapio">Fazer pedido <Arrow /></a>
          </div>
        </div>
      </header>

      {page ? <main id="inicio"><Policy page={page} /></main> : (
      <main id="inicio">
        <CakeStory ready={ready} />
        <section className="hero">
          <div className="wrap hero-grid">
            <motion.div className="hero-in" variants={heroIn} initial="hidden" animate={ready ? 'show' : 'hidden'}>
              <motion.p className="eyebrow" variants={rise}>Padaria &amp; confeitaria · Guaíra-PR <span className={`status ${now.open ? 'on' : ''}`}><i aria-hidden />{now.label}</span></motion.p>
              <motion.h1 variants={stagger06}><MaskText text="Pão quentinho e confeitaria fina, todo dia." /></motion.h1>
              <motion.p className="lead" variants={rise}>Pães, bolos, salgados e café da manhã na Av. Thomaz Luiz Zeballos. Monte o pedido aqui e mande direto pro nosso WhatsApp.</motion.p>
              <motion.div className="hero-cta" variants={rise}>
                <a className="btn pill" href="#cardapio">Ver o cardápio <Arrow /></a>
                <a className="text-link" href="#encomendas">Encomendar bolo</a>
              </motion.div>
              <motion.ul id="produtos" className="cats" variants={stagger10} aria-label="Categorias">
                {CATS.map((c) => (
                  <motion.li key={c.label} variants={rise}>
                    <a href={c.href} {...lift}><img src={c.img} alt="" /><span>{c.label}</span></a>
                  </motion.li>
                ))}
              </motion.ul>
            </motion.div>
            {/* foto viva: o arco faz o parallax (motion); a foto respira devagar (CSS .hero-img) */}
            <motion.div className="hero-media" style={{ y: heroY }} initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : undefined} transition={{ duration: 1.2 }}>
              <div className="arch"><img className="hero-img" src="img/cappuccino-croissant.jpg" alt="Cappuccino e croissant numa mesa de madeira" /></div>
              <Seal />
            </motion.div>
          </div>
        </section>

        <section className="perks" aria-label="Por que pedir na Santa Clara">
          <motion.ul className="wrap perks-in" variants={stagger10} {...inView}>
            {PERKS.map(({ Icon, title, text }) => (
              <motion.li key={title} variants={rise}><Icon aria-hidden /><div><b>{title}</b><span>{text}</span></div></motion.li>
            ))}
          </motion.ul>
        </section>

        {natal && (
          <section id="natal" className="sec natal-sec">
            <div className="wrap order-grid">
              <div>
                <Title script="Natal Santa Clara">Sua ceia encomendada com a gente</Title>
                <motion.p className="lead" variants={rise} {...inView}>Panetone, chocotone, rabanada e torta de nozes pra sua ceia. Escolha os itens, marque o dia da retirada e o pedido vai pronto pro WhatsApp.</motion.p>
                <motion.ul className="natal-dates" variants={stagger10} {...inView}>
                  <motion.li variants={rise}><b>{NATAL.pedidosAte}</b>último dia pra encomendar</motion.li>
                  <motion.li variants={rise}><b>{NATAL.retiradaAte}</b>última retirada antes da ceia</motion.li>
                </motion.ul>
              </div>
              <Column cat="natal" menu={menu} cart={cart} onAdd={add} onSub={sub} delay={.15} />
            </div>
          </section>
        )}

        <HowTo />

        <section id="cardapio" className="sec menu-sec">
          <div className="wrap">
            <Title script="Cardápio">Escolha, toque no + e pronto</Title>
            <div className="board">
              {(['paes', 'confeitaria', 'lanches'] as const).map((c, i) => <Column key={c} cat={c} menu={menu} cart={cart} onAdd={add} onSub={sub} delay={i * .12} />)}
            </div>
          </div>
        </section>

        <section id="encomendas" className="sec order-sec">
          <div className="wrap order-grid">
            <div>
              <Title script="Encomendas" light>Para festas e datas especiais</Title>
              <motion.p className="lead" variants={rise} {...inView}>Aniversário, café da empresa, chá de bebê: escolha os itens, diga o dia e a gente confirma tudo pelo WhatsApp.</motion.p>
              <motion.ol className="how light" aria-label="Como encomendar" variants={stagger12} {...inView}>
                <motion.li variants={rise}><b>1</b>Escolha bolo, salgados ou docinhos</motion.li>
                <motion.li variants={rise}><b>2</b>No carrinho, marque o dia e o horário</motion.li>
                <motion.li variants={rise}><b>3</b>Combine sabores e prazo com a gente</motion.li>
              </motion.ol>
            </div>
            <Column cat="encomendas" menu={menu} cart={cart} onAdd={add} onSub={sub} delay={.15} />
          </div>
        </section>

        <section className="sec gallery-sec" aria-label="Fotos dos produtos">
          <div className="wrap">
            <Title script="Delícias">Pra dar água na boca</Title>
            <motion.div className="mosaic" variants={stagger10} {...inView}>
              {GALLERY.map(([img, name]) => (
                <motion.figure key={img} variants={unveil}>
                  <img src={`img/${img}`} alt={name} loading="lazy" decoding="async" />
                  <figcaption className="script">{name}</figcaption>
                </motion.figure>
              ))}
            </motion.div>
          </div>
        </section>

        <section id="contato" className="sec contact-sec">
          <div className="wrap">
            <Title script="Visite a gente">Nossa localização e contato</Title>
            <motion.div className="contact" variants={stagger15} {...inView}>
              {/* mapa do Google só carrega com o toque da pessoa (ele grava cookies do Google) */}
              {mapOn ? (
                <iframe className="map" title="Mapa da Santa Clara Panificadora" referrerPolicy="no-referrer-when-downgrade"
                  src={`https://www.google.com/maps?q=${MAP_Q}&output=embed`} />
              ) : (
                <motion.div className="map map-off" variants={rise}>
                  <MapPin size={34} aria-hidden />
                  <p>{ADDRESS} · Guaíra-PR</p>
                  <button type="button" className="btn" onClick={() => setMapOn(true)}>Mostrar mapa</button>
                  <small>Carrega o Google Maps, que pode usar cookies do Google.</small>
                </motion.div>
              )}
              <motion.ul className="info" variants={stagger08}>
                <motion.li variants={rise}><MapPin aria-hidden /><div><b>Endereço</b>{ADDRESS} · Guaíra-PR<a href={`https://www.google.com/maps/dir/?api=1&destination=${MAP_Q}`} target="_blank" rel="noopener">Como chegar →</a></div></motion.li>
                <motion.li variants={rise}><Phone aria-hidden /><div><b>Telefone</b><a href={TEL_HREF}>{TEL}</a></div></motion.li>
                <motion.li variants={rise}><MessageCircle aria-hidden /><div><b>WhatsApp</b><a href={waLink()} target="_blank" rel="noopener">{WA_TEXT}</a></div></motion.li>
                <motion.li variants={rise}><Mail aria-hidden /><div><b>Email</b><a href={`mailto:${EMAIL}`}>{EMAIL}</a></div></motion.li>
                <motion.li variants={rise}><Clock aria-hidden /><div><b>Horário</b>
                  {hoursList().map((h) => <span key={h.days}>{h.days}: {h.hours}</span>)}
                  <span className={`status ${now.open ? 'on' : ''}`}><i aria-hidden />{now.label}</span>
                </div></motion.li>
              </motion.ul>
            </motion.div>
          </div>
        </section>

        <section className="cta" style={{ backgroundImage: 'url(img/pao-frances-960.jpg)' }}>
          <motion.div className="wrap cta-in" variants={stagger12} {...inView}>
            <motion.p className="script" variants={rise}>Bateu a vontade?</motion.p>
            <motion.h2 variants={stagger06}><MaskText text="Monte seu pedido e mande pelo WhatsApp" /></motion.h2>
            <motion.div className="hero-cta" variants={rise}>
              <a className="btn pill oak" href="#cardapio">Ver o cardápio <Arrow /></a>
              <a className="btn ghost light" href={waLink()} target="_blank" rel="noopener">Falar no WhatsApp</a>
            </motion.div>
          </motion.div>
        </section>
      </main>
      )}

      <footer className="foot">
        <div className="wrap foot-grid">
          <div className="foot-brand">
            <Logo small />
            <p>Pães, bolos, salgados e encomendas para festas em Guaíra-PR.</p>
            <a href={FACEBOOK} target="_blank" rel="noopener">Facebook <ArrowUpRight size={14} aria-hidden /></a>
          </div>
          <nav aria-label="Políticas">
            <h3>Políticas</h3>
            {(Object.keys(POLICIES) as PolicyKey[]).map((k) => <a key={k} href={`#${k}`}>{POLICIES[k]}</a>)}
            <button type="button" className="foot-forget" onClick={forgetDevice}>Apagar meus dados deste aparelho</button>
          </nav>
          <nav aria-label="Rodapé">
            <h3>Navegue</h3>
            <a href="#produtos">Produtos</a><a href="#cardapio">Cardápio</a><a href="#encomendas">Encomendas</a><a href="#contato">Contato</a>
          </nav>
          <div>
            <h3>Contato</h3>
            <a href={TEL_HREF}>{TEL}</a>
            <a href={waLink()} target="_blank" rel="noopener">WhatsApp {WA_TEXT}</a>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <span>{ADDRESS} · Guaíra-PR</span>
          </div>
          <div>
            <h3>Horário</h3>
            {hoursList().map((h) => <span key={h.days}>{h.days}: {h.hours}</span>)}
          </div>
        </div>
        <div className="wrap foot-bottom">
          <p>© {new Date().getFullYear()} {EMPRESA.razaoSocial || EMPRESA.nome}{EMPRESA.cnpj && ` · CNPJ ${EMPRESA.cnpj}`} · {ADDRESS}, {EMPRESA.cidade}</p>
          <p className="credits">Privacidade: o site não coleta nem guarda dados pessoais. O pedido vai direto para o nosso WhatsApp e o carrinho fica só no seu aparelho.</p>
          <details className="credits">
            <summary>Créditos das fotos (Wikimedia Commons)</summary>
            <p>{CREDITS.map(([by, file, lic], i) => (
              <span key={file}>{i ? ' · ' : ''}<a href={`https://commons.wikimedia.org/wiki/File:${file}`}>{by}</a> {lic}</span>
            ))}</p>
          </details>
        </div>
      </footer>

      <AnimatePresence>
        {n > 0 && !open && (
          <motion.button className="float-cart" onClick={() => setOpen(true)} initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}>
            <ShoppingBag size={20} /><span><b>{n} {n === 1 ? 'item' : 'itens'}</b> · {brl(total(cart, menu))}</span><em>Revisar pedido →</em>
          </motion.button>
        )}
      </AnimatePresence>

      <PrivacyNotice />
      <CartDrawer menu={menu} open={open} onClose={close} cart={cart} onAdd={add} onSub={sub} onRemove={remove} onClear={() => setCart({})} info={info} setInfo={setInfo} />
    </>
  );
}
