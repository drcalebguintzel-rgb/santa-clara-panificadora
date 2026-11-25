import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight, CakeSlice, Clock, Mail, MapPin, MessageCircle, Phone, ShoppingBag, Wheat } from 'lucide-react';
import { CartDrawer } from '@/components/CartDrawer';
import { Column } from '@/components/Menu';
import { MENU } from '@/data/menu';
import { hideBoot } from '@/lib/boot';
import { SCHEDULE, hhmm, status } from '@/lib/hours';
import { ease, group, inView, moved, rise, unveil } from '@/lib/motion';
import { ADDRESS, EMPTY_INFO, brl, count, total, waLink, type Cart, type OrderInfo } from '@/lib/order';

// variantes fixas fora do componente: o App re-renderiza a cada mudança no carrinho
const stagger12 = group(.12);
const stagger10 = group(.1);
const stagger15 = group(.15);
const stagger08 = group(.08);
const heroIn = group(.14, .25); // começa enquanto a cortina do carregamento sobe

// bloco de produto sobe só com o mouse mexendo (classe direto no DOM pra não re-renderizar a página)
const lift = {
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => { if (moved(e)) e.currentTarget.classList.add('lift'); },
  onPointerLeave: (e: React.PointerEvent<HTMLElement>) => { if (e.currentTarget.classList.contains('lift')) e.currentTarget.classList.remove('lift'); },
};

const TEL = '(44) 3642-2836', TEL_HREF = 'tel:+554436422836';
const WA_TEXT = '(44) 99873-9950';
const EMAIL = 'santaclara2836@gmail.com';
const FACEBOOK = 'https://www.facebook.com/SantaClaraPanificadoraeConfeitaria/';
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
];

// faixa logo abaixo da capa
const PERKS = [
  { Icon: Wheat, title: 'Fornadas o dia todo', text: 'Pão francês saindo do forno várias vezes ao dia.' },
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

function Title({ script, children, light }: { script: string; children: React.ReactNode; light?: boolean }) {
  return (
    <motion.header className={`stitle ${light ? 'light' : ''}`} variants={stagger12} {...inView}>
      <motion.p className="script" variants={rise}>{script}</motion.p>
      <motion.h2 variants={rise}>{children}</motion.h2>
    </motion.header>
  );
}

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
  const n = count(cart, MENU);
  // foto da capa desce mais devagar que a página (parallax); desligado com "reduzir movimento"
  const calm = useReducedMotion();
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 800], [0, calm ? 0 : 160]);
  // capa só anima quando a tela de carregamento sai (index.html + lib/boot.ts)
  const [ready, setReady] = useState(false);
  useEffect(() => { hideBoot().then(() => setReady(true)); }, []);

  return (
    <>
      <a className="skip" href="#cardapio">Pular para o cardápio</a>
      <header className="top" id="top">
        <div className="wrap top-bar">
          <a className="top-tel" href={TEL_HREF}><Phone size={16} /> {TEL}</a>
          <Logo />
          <div className="top-right">
            <span className={`status ${now.open ? 'on' : ''}`}><i aria-hidden />{now.label}</span>
            <button className="cart-btn" onClick={() => setOpen(true)} aria-label={`Abrir carrinho, ${n} ${n === 1 ? 'item' : 'itens'}`}>
              <ShoppingBag size={20} />
              <AnimatePresence>{n > 0 && <motion.b key={n} initial={{ scale: .4 }} animate={{ scale: 1 }}>{n}</motion.b>}</AnimatePresence>
            </button>
          </div>
        </div>
        <nav className="wrap nav" aria-label="Seções">
          <a href="#produtos">Produtos</a><a href="#cardapio">Cardápio</a><a href="#encomendas">Encomendas</a><a href="#contato">Contato</a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <motion.img className="hero-img" style={{ y: heroY }} initial={{ scale: 1.08 }} animate={ready ? { scale: 1 } : undefined} transition={{ duration: 1.8, ease }}
            src="img/cappuccino-croissant.jpg" alt="Cappuccino e croissant numa mesa de madeira" />
          <motion.div className="wrap hero-in" variants={heroIn} initial="hidden" animate={ready ? 'show' : 'hidden'}>
            <motion.p className="script" variants={rise}>Padaria e confeitaria em Guaíra</motion.p>
            <motion.h1 variants={rise}>Pão quentinho e confeitaria fina, todo dia.</motion.h1>
            <motion.p className="lead" variants={rise}>Pães, bolos, salgados e café da manhã na Av. Thomaz Luiz Zeballos. Monte o pedido aqui e mande direto pro nosso WhatsApp.</motion.p>
            <motion.div className="hero-cta" variants={rise}>
              <a className="btn" href="#cardapio">Ver o cardápio</a>
              <a className="btn ghost light" href="#encomendas">Encomendar bolo</a>
            </motion.div>
          </motion.div>
        </section>

        <section className="perks" aria-label="Por que pedir na Santa Clara">
          <motion.ul className="wrap perks-in" variants={stagger10} {...inView}>
            {PERKS.map(({ Icon, title, text }) => (
              <motion.li key={title} variants={rise}><Icon aria-hidden /><div><b>{title}</b><span>{text}</span></div></motion.li>
            ))}
          </motion.ul>
        </section>

        <section id="produtos" className="sec tiles-sec">
          <motion.div className="wrap tiles" variants={stagger10} {...inView}>
            <motion.a className="tile t-paper" href="#cardapio" variants={rise} {...lift}><div><h3>Pães e salgados</h3><p>Pão francês a toda hora, pão de queijo, cucas e salgados.</p></div><img src="img/pao-de-queijo-960.webp" alt="" loading="lazy" /></motion.a>
            <motion.a className="tile t-wine" href="#cardapio" variants={rise} {...lift}><div><h3>Confeitaria</h3><p>Bolos, tortas e doces finos para os seus momentos.</p></div><img src="img/red-velvet-960.webp" alt="" loading="lazy" /></motion.a>
            <motion.a className="tile t-photo" href="#cardapio" variants={rise} {...lift}><img src="img/omelete.jpg" alt="" loading="lazy" /><div><h3>Café e lanches</h3><p>Café da manhã e lanche da tarde.</p></div></motion.a>
            <motion.a className="tile t-gold" href="#encomendas" variants={rise} {...lift}><div><h3>Encomendas e festas</h3><p>Bolo decorado, salgados e docinhos por cento.</p></div><img src="img/tortinha-960.webp" alt="" loading="lazy" /></motion.a>
          </motion.div>
        </section>

        <section id="cardapio" className="sec menu-sec">
          <div className="wrap">
            <Title script="Cardápio">Feito aqui, todo dia</Title>
            <motion.ol className="how" aria-label="Como pedir" variants={stagger12} {...inView}>
              <motion.li variants={rise}><b>1</b>Toque no + pra juntar no carrinho</motion.li>
              <motion.li variants={rise}><b>2</b>Escolha retirada ou entrega</motion.li>
              <motion.li variants={rise}><b>3</b>O pedido vai prontinho pro WhatsApp</motion.li>
            </motion.ol>
            <div className="board">
              {(['paes', 'confeitaria', 'lanches'] as const).map((c, i) => <Column key={c} cat={c} menu={MENU} cart={cart} onAdd={add} onSub={sub} delay={i * .12} />)}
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
            <Column cat="encomendas" menu={MENU} cart={cart} onAdd={add} onSub={sub} delay={.15} />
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
              <motion.iframe variants={rise} className="map" title="Mapa da Santa Clara Panificadora" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                src={`https://www.google.com/maps?q=${MAP_Q}&output=embed`} />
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
            <motion.h2 variants={rise}>Monte seu pedido e mande pelo WhatsApp</motion.h2>
            <motion.div className="hero-cta" variants={rise}>
              <a className="btn gold" href="#cardapio">Ver o cardápio</a>
              <a className="btn ghost light" href={waLink()} target="_blank" rel="noopener">Falar no WhatsApp</a>
            </motion.div>
          </motion.div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap foot-grid">
          <div className="foot-brand">
            <Logo small />
            <p>Pães, bolos, salgados e encomendas para festas em Guaíra-PR.</p>
            <a href={FACEBOOK} target="_blank" rel="noopener">Facebook <ArrowUpRight size={14} aria-hidden /></a>
          </div>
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
          <p>© {new Date().getFullYear()} Santa Clara Panificadora &amp; Confeitaria</p>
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
            <ShoppingBag size={20} /><span><b>{n} {n === 1 ? 'item' : 'itens'}</b> · {brl(total(cart, MENU))}</span><em>Revisar pedido →</em>
          </motion.button>
        )}
      </AnimatePresence>

      <CartDrawer menu={MENU} open={open} onClose={close} cart={cart} onAdd={add} onSub={sub} onRemove={remove} onClear={() => setCart({})} info={info} setInfo={setInfo} />
    </>
  );
}
