import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Clock, Mail, MapPin, MessageCircle, Phone, ShoppingBag } from 'lucide-react';
import { CartDrawer } from '@/components/CartDrawer';
import { Column } from '@/components/Menu';
import { MENU } from '@/data/menu';
import { SCHEDULE, hhmm, status } from '@/lib/hours';
import { ADDRESS, EMPTY_INFO, brl, count, total, waLink, type Cart, type OrderInfo } from '@/lib/order';

const TEL = '(44) 3642-2836', TEL_HREF = 'tel:+554436422836';
const WA_TEXT = '(44) 99873-9950';
const EMAIL = 'santaclara2836@gmail.com';
const MAP_Q = encodeURIComponent(`${ADDRESS}, Guaíra - PR`);
const slow = [.16, 1, .3, 1] as const;

const CREDITS: [string, string, string][] = [
  ['Jonathan Wilkins', 'P%C3%A3o_de_Queijo_-_cheese_bread.jpg', 'CC BY-SA 3.0'],
  ['Kimberly Mace', 'Cake_red_velvet.jpg', 'CC BY-SA 3.0'],
  ['Martin van Dam', 'Cheesecake_with_slice_cut_out.jpg', 'CC BY 2.0'],
  ['stu_spivack', 'Citrus_meringue_tart_with_berries.jpg', 'CC BY-SA 2.0'],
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
    <motion.header className={`stitle ${light ? 'light' : ''}`} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .6 }} transition={{ duration: 1.1, ease: slow }}>
      <p className="script">{script}</p>
      <h2>{children}</h2>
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
          <img className="hero-img" src="img/cappuccino-croissant.jpg" alt="Cappuccino e croissant numa mesa de madeira" />
          <motion.div className="wrap hero-in" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, ease: slow, delay: .15 }}>
            <p className="script">Padaria e confeitaria em Guaíra</p>
            <h1>Pão quentinho e confeitaria fina, todo dia.</h1>
            <p className="lead">Pães, bolos, salgados e café da manhã na Av. Thomaz Luiz Zeballos. Monte o pedido aqui e mande direto pro nosso WhatsApp.</p>
            <div className="hero-cta">
              <a className="btn" href="#cardapio">Ver o cardápio</a>
              <a className="btn ghost light" href="#encomendas">Encomendar bolo</a>
            </div>
          </motion.div>
        </section>

        <section id="produtos" className="sec tiles-sec">
          <div className="wrap tiles">
            <a className="tile t-paper" href="#cardapio"><div><h3>Pães e salgados</h3><p>Pão francês a toda hora, pão de queijo, cucas e salgados.</p></div><img src="img/pao-de-queijo-960.webp" alt="" loading="lazy" /></a>
            <a className="tile t-wine" href="#cardapio"><div><h3>Confeitaria</h3><p>Bolos, tortas e doces finos para os seus momentos.</p></div><img src="img/red-velvet-960.webp" alt="" loading="lazy" /></a>
            <a className="tile t-photo" href="#cardapio"><img src="img/omelete.jpg" alt="" loading="lazy" /><div><h3>Café e lanches</h3><p>Café da manhã e lanche da tarde.</p></div></a>
            <a className="tile t-gold" href="#encomendas"><div><h3>Encomendas e festas</h3><p>Bolo decorado, salgados e docinhos por cento.</p></div><img src="img/tortinha-960.webp" alt="" loading="lazy" /></a>
          </div>
        </section>

        <section id="cardapio" className="sec menu-sec">
          <div className="wrap">
            <Title script="Cardápio">Feito aqui, todo dia</Title>
            <ol className="how" aria-label="Como pedir">
              <li><b>1</b>Toque no + pra juntar no carrinho</li>
              <li><b>2</b>Escolha retirada ou entrega</li>
              <li><b>3</b>O pedido vai prontinho pro WhatsApp</li>
            </ol>
            <div className="board">
              {(['paes', 'confeitaria', 'lanches'] as const).map((c) => <Column key={c} cat={c} menu={MENU} cart={cart} onAdd={add} onSub={sub} />)}
            </div>
          </div>
        </section>

        <section id="encomendas" className="sec order-sec">
          <div className="wrap order-grid">
            <div>
              <Title script="Encomendas" light>Para festas e datas especiais</Title>
              <p className="lead">Aniversário, café da empresa, chá de bebê: escolha os itens, diga o dia e a gente confirma tudo pelo WhatsApp.</p>
              <ol className="how light" aria-label="Como encomendar">
                <li><b>1</b>Escolha bolo, salgados ou docinhos</li>
                <li><b>2</b>No carrinho, marque o dia e o horário</li>
                <li><b>3</b>Combine sabores e prazo com a gente</li>
              </ol>
            </div>
            <Column cat="encomendas" menu={MENU} cart={cart} onAdd={add} onSub={sub} />
          </div>
        </section>

        <section id="contato" className="sec contact-sec">
          <div className="wrap">
            <Title script="Visite a gente">Nossa localização e contato</Title>
            <div className="contact">
              <iframe className="map" title="Mapa da Santa Clara Panificadora" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                src={`https://www.google.com/maps?q=${MAP_Q}&output=embed`} />
              <ul className="info">
                <li><MapPin aria-hidden /><div><b>Endereço</b>{ADDRESS} · Guaíra-PR<a href={`https://www.google.com/maps/dir/?api=1&destination=${MAP_Q}`} target="_blank" rel="noopener">Como chegar →</a></div></li>
                <li><Phone aria-hidden /><div><b>Telefone</b><a href={TEL_HREF}>{TEL}</a></div></li>
                <li><MessageCircle aria-hidden /><div><b>WhatsApp</b><a href={waLink()} target="_blank" rel="noopener">{WA_TEXT}</a></div></li>
                <li><Mail aria-hidden /><div><b>Email</b><a href={`mailto:${EMAIL}`}>{EMAIL}</a></div></li>
                <li><Clock aria-hidden /><div><b>Horário</b>
                  {hoursList().map((h) => <span key={h.days}>{h.days}: {h.hours}</span>)}
                  <span className={`status ${now.open ? 'on' : ''}`}><i aria-hidden />{now.label}</span>
                </div></li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap foot-in">
          <Logo small />
          <p>{ADDRESS} · Guaíra-PR · <a href={TEL_HREF}>{TEL}</a></p>
          <p className="credits">Privacidade: o site não coleta nem guarda dados pessoais. O pedido vai direto para o nosso WhatsApp e o carrinho fica só no seu aparelho.</p>
          <p className="credits">Fotos (Wikimedia Commons):{' '}
            {CREDITS.map(([by, file, lic], i) => (
              <span key={file}>{i ? ' · ' : ''}<a href={`https://commons.wikimedia.org/wiki/File:${file}`}>{by}</a> {lic}</span>
            ))}
          </p>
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
