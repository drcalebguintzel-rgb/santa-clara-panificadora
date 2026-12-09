import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import data from '@/data/bolo-layers.json';
import { group, rise } from '@/lib/motion';
import { ADDRESS } from '@/lib/order';

// ABERTURA DA HOME: o nome "SANTA CLARA" com um bolo de camadas no meio. A seção fica presa na tela e, conforme se rola,
// o bolo se abre camada por camada (movimento contínuo, nada de trocar foto) e os textos de cada camada passam ao lado.
// As 7 camadas são recortes da imagem de referência (tools/extract-cake.js do projeto do Heroes). TROCAR pelas fotos reais
// de um bolo da casa quando o dono mandar: gerar o mesmo conjunto de arquivos e atualizar src/data/bolo-layers.json e ASM.
type Box = { x: number; y: number; w: number; h: number };
const NAMES = ['topo', 'massa1', 'creme1', 'morangos', 'massa2', 'creme2', 'massa3'] as const;
const BOX = data as Record<(typeof NAMES)[number], Box>;
// topo de cada camada com o bolo MONTADO, no mesmo sistema de coordenadas das camadas separadas (quadro de 262x756)
const ASM = [190, 300, 352, 410, 405, 470, 530];
const SW = 262, SH = 756, CY = SH / 2, N = NAMES.length;

const clamp = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const inOut = (t: number) => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

// quanto a camada i está "aberta" (0 montada, 1 separada) no progresso p da rolagem. Abre de cima pra baixo, fecha de baixo pra cima.
const open = (i: number, p: number) => inOut((p - (.12 + i * .016)) / .2) * (1 - inOut((p - (.84 + (N - 1 - i) * .007)) / .06));
const yAt = (i: number, p: number) => ASM[i] + (BOX[NAMES[i]].y - ASM[i]) * open(i, p);
const win = (p: number, a: number, b: number) => smooth((p - (a - .012)) / .024) * (1 - smooth((p - (b - .012)) / .024));

// um texto por grupo de camadas, de cima pra baixo; a..b = janela da rolagem em que aparece.
// TEXTOS descrevem o que a imagem de referência mostra: conferir com os bolos reais da casa.
const CH = [
  { t: 'Chantilly, morangos e chocolate', d: 'Chantilly por cima, morangos e raspas de chocolate.', ls: [0], a: .44, b: .5, side: 'right' },
  { t: 'Massa macia', d: 'Massa branca, macia e dourada.', ls: [1], a: .52, b: .58, side: 'left' },
  { t: 'Creme e morangos', d: 'Creme macio entre as camadas, com morangos fatiados.', ls: [2, 3], a: .6, b: .66, side: 'right' },
  { t: 'Mais massa, mais creme', d: 'Outra camada de massa e creme com amêndoas laminadas.', ls: [4, 5], a: .68, b: .74, side: 'left' },
  { t: 'A base', d: 'Tudo termina numa base fofinha. Encomende o seu.', ls: [6], a: .76, b: .82, side: 'right' },
] as const;
const focus = (i: number, p: number) => Math.max(0, ...CH.filter((c) => (c.ls as readonly number[]).includes(i)).map((c) => win(p, c.a, c.b)));
const dim = (p: number) => smooth((p - .42) / .04) * (1 - smooth((p - .84) / .04));
const anchor = (c: (typeof CH)[number], p: number) => (c.ls as readonly number[]).reduce((s: number, l) => s + yAt(l, p) + BOX[NAMES[l]].h / 2, 0) / c.ls.length;
const src = (i: number) => `img/bolo/${NAMES[i]}.webp`;

function Layer({ i, p }: { i: number; p: MotionValue<number> }) {
  const b = BOX[NAMES[i]];
  const y = useTransform(p, (v) => yAt(i, v));
  const rotate = useTransform(p, (v) => (i % 2 ? -1 : 1) * 2.6 * open(i, v));
  const opacity = useTransform(p, (v) => 1 - .62 * dim(v) * (1 - focus(i, v))); // fora de foco, a camada some um pouco
  const filter = useTransform(p, (v) => `drop-shadow(0 ${12 + 14 * open(i, v)}px 18px rgba(59,36,20,.32))`);
  return <motion.img src={src(i)} alt="" decoding="async" draggable={false} className="cake-layer" style={{ left: b.x, width: b.w, height: b.h, y, rotate, opacity, filter, zIndex: 20 - i }} />;
}

function Callout({ c, n, p, k }: { c: (typeof CH)[number]; n: number; p: MotionValue<number>; k: MotionValue<number> }) {
  const opacity = useTransform(p, (v) => win(v, c.a, c.b));
  const y = useTransform([p, k], ([pv, kv]: number[]) => Math.max((anchor(c, pv) - CY) * kv, 170 - innerHeight * .44)); // nunca sobe até o cabeçalho
  return (
    <motion.div className={`cake-cap ${c.side}`} style={{ opacity, y }} aria-hidden>
      <span className="cake-eyebrow">Camada {n + 1} de {CH.length}</span>
      <h3>{c.t}</h3>
      <p>{c.d}</p>
    </motion.div>
  );
}

const Arrow = () => <i className="arr" aria-hidden><ArrowRight size={16} /></i>;
const hidden = group(.12, .15);

export function CakeStory({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const k = useMotionValue(1);
  useEffect(() => {
    const f = () => {
      const v = Math.min(innerHeight * (innerWidth < 860 ? .52 : .8) / SH, innerWidth * .86 / SW);
      k.set(v);
      const s = ref.current?.style;
      s?.setProperty('--k', String(v));
      // vão no meio de "SANTA CLARA" = largura do bolo montado (com a escala da abertura), pra ele não cobrir letra nenhuma
      s?.setProperty('--gap', `${Math.round(215 * v * 1.08 * 1.06)}px`);
    };
    f(); addEventListener('resize', f);
    return () => removeEventListener('resize', f);
  }, [k]);

  const stageScale = useTransform([p, k], ([pv, kv]: number[]) => kv * (1.08 - .08 * smooth(pv / .22)));
  const heroOp = useTransform(p, (v) => 1 - smooth((v - .03) / .08));
  const heroY = useTransform(p, (v) => -70 * smooth((v - .03) / .1));
  const heroEvents = useTransform(heroOp, (o) => (o > .4 ? 'auto' : 'none'));
  const word = useTransform(p, (v) => 1 + .3 * smooth(v / .2));
  const wordOp = useTransform(p, (v) => 1 - smooth((v - .06) / .14));
  const endOp = useTransform(p, (v) => smooth((v - .93) / .04));
  const endEvents = useTransform(endOp, (o) => (o > .4 ? 'auto' : 'none'));
  const bar = useTransform(p, [0, 1], [0, 1]);

  const hero = (
    <>
      <span className="cake-eyebrow">Padaria &amp; confeitaria · Guaíra-PR</span>
      <p className="cake-lead">Bolos, pães e salgados todo dia. Role pra ver um bolo por dentro.</p>
      <div className="cake-cta">
        <a className="btn pill" href="#cardapio">Ver o cardápio <Arrow /></a>
        <a className="text-link" href="#encomendas">Encomendar bolo</a>
      </div>
    </>
  );

  // "reduzir movimento": sem rolagem pinada. Bolo montado + os textos em lista.
  if (reduce) {
    return (
      <section className="cake-static" aria-label="Santa Clara Panificadora e Confeitaria">
        <div className="wrap">
          <p className="cake-word" aria-hidden>SANTA CLARA</p>
          {hero}
          <div className="cake-stack" aria-hidden>
            {NAMES.map((_, i) => <img key={i} src={src(i)} alt="" className="cake-layer" style={{ left: BOX[NAMES[i]].x, top: ASM[i] - 150, width: BOX[NAMES[i]].w, height: BOX[NAMES[i]].h, zIndex: 20 - i }} />)}
          </div>
          <ul className="cake-list">{CH.map((c) => <li key={c.t}><b>{c.t}</b>{c.d}</li>)}</ul>
          <p className="cake-note">Ilustração de referência. O bolo real pode variar.</p>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="cake" aria-label="Santa Clara Panificadora e Confeitaria: um bolo se abre conforme você rola">
      <div className="cake-pin">
        <div className="cake-glow" aria-hidden />

        <motion.p className="cake-word" aria-hidden style={{ scale: word, opacity: wordOp }} variants={group(.1, .1)} initial="hidden" animate={ready ? 'show' : 'hidden'}>
          <motion.span variants={rise}>SANTA CLARA</motion.span>
        </motion.p>

        <div className="cake-plate" aria-hidden />
        <motion.div className="cake-stage" style={{ scale: stageScale }} aria-hidden>
          {NAMES.map((_, i) => <Layer key={i} i={i} p={p} />)}
        </motion.div>

        <motion.div className="cake-hero" style={{ opacity: heroOp, y: heroY, pointerEvents: heroEvents }} variants={hidden} initial="hidden" animate={ready ? 'show' : 'hidden'}>
          <motion.div variants={rise}>{hero}</motion.div>
        </motion.div>

        <div className="cake-corner" aria-hidden>{ADDRESS}<br />Guaíra-PR</div>

        {CH.map((c, n) => <Callout key={c.t} c={c} n={n} p={p} k={k} />)}

        <motion.div className="cake-end" style={{ opacity: endOp, pointerEvents: endEvents }}>
          <h2 className="cake-end-h">Encomende o seu.</h2>
          <a className="btn pill" href="#encomendas">Encomendar bolo <Arrow /></a>
        </motion.div>

        <div className="cake-progress" aria-hidden><motion.i style={{ scaleX: bar }} /></div>
        <p className="cake-note">Ilustração de referência. O bolo real pode variar.</p>
        <ul className="sr-only">{CH.map((c) => <li key={c.t}>{c.t}: {c.d}</li>)}</ul>
      </div>
    </section>
  );
}
