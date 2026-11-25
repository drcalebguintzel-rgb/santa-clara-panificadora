import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus } from 'lucide-react';
import { CATEGORIES, type Category, type MenuItem } from '@/data/menu';
import { ease, group, inView, moved, rise, unveil } from '@/lib/motion';
import { brl, type Cart } from '@/lib/order';

const spring = { type: 'spring' as const, stiffness: 420, damping: 30 };
const rowsIn = group(.06, .2);

export function Stepper({ qty, name, onAdd, onSub }: { qty: number; name: string; onAdd: () => void; onSub: () => void }) {
  return (
    <div className={`stepper ${qty ? 'on' : ''}`}>
      <AnimatePresence initial={false} mode="popLayout">
        {qty > 0 && (
          <motion.span key="q" className="stepper-q" initial={{ opacity: 0, scale: .5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .5 }} transition={spring}>
            <button type="button" onClick={onSub} aria-label={`Tirar um ${name}`}><Minus size={16} strokeWidth={3} /></button>
            <b aria-live="polite">{qty}</b>
          </motion.span>
        )}
      </AnimatePresence>
      <motion.button type="button" onClick={onAdd} aria-label={`Adicionar ${name}`} whileTap={{ scale: .85 }}><Plus size={18} strokeWidth={3} /></motion.button>
    </div>
  );
}

// uma linha do cardápio: nome, pontilhado até o preço, descrição e o + do carrinho
// onShow: mouse mexendo, foco ou toque na linha (troca a foto da coluna)
export function Row({ item, qty, onAdd, onSub, onShow, active }: { item: MenuItem; qty: number; onAdd: () => void; onSub: () => void; onShow?: () => void; active?: boolean }) {
  const out = item.available === false;
  return (
    <motion.li variants={rise} className={`row ${qty ? 'picked' : ''} ${out ? 'out' : ''} ${active ? 'showing' : ''}`} onPointerMove={(e) => { if (moved(e)) onShow?.(); }} onFocus={onShow} onClick={onShow}>
      <div className="row-main">
        <p className="row-line"><strong>{item.name}</strong><span className="dots" aria-hidden /><span className="row-price">{brl(item.price)}</span></p>
        <p className="row-desc">{item.desc} <small>· {item.unit}</small>{out ? <em className="tag out">Esgotado hoje</em> : item.tag && <em className="tag">{item.tag}</em>}</p>
      </div>
      {!out && <Stepper qty={qty} name={item.name} onAdd={onAdd} onSub={onSub} />}
    </motion.li>
  );
}

// coluna do cardápio: a foto do topo mostra o produto que está sob o mouse (ou com foco/toque)
export function Column({ cat, menu, cart, onAdd, onSub, delay = 0 }: { cat: Category; menu: MenuItem[]; cart: Cart; onAdd: (id: string) => void; onSub: (id: string) => void; delay?: number }) {
  const c = CATEGORIES.find((x) => x.id === cat)!;
  const items = menu.filter((m) => m.category === cat);
  const [pick, setPick] = useState<MenuItem | null>(null);
  const colIn = useMemo(() => group(.07, delay), [delay]);
  const lastMove = useRef(0);
  const shown = pick?.img ? pick : null;
  const src = shown?.img ?? c.img;
  // todas as fotos ficam empilhadas e já carregadas; a troca é só de opacidade (CSS), sem criar <img> novo
  const photos = [...new Set([c.img, ...items.flatMap((m) => (m.img ? [m.img] : []))])];
  return (
    <motion.article className="col" variants={colIn} {...inView}
      onPointerMove={(e) => { if (moved(e)) lastMove.current = e.timeStamp; }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse' && e.timeStamp - lastMove.current < 150) setPick(null); }}>
      <motion.figure className="col-photo" variants={unveil}>
        {photos.map((p) => <img key={p} src={p} alt="" loading="lazy" decoding="async" className={p === src ? 'on' : undefined} />)}
        <figcaption className="script">{c.label}</figcaption>
        <AnimatePresence>
          {shown && (
            <motion.span key="pick" className="col-pick" aria-hidden initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: .35, ease }}>
              {shown.name} · {brl(shown.price)}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.figure>
      <motion.ul className="rows" variants={rowsIn}>
        {items.map((m) => (
          <Row key={m.id} item={m} qty={cart[m.id] ?? 0} onAdd={() => onAdd(m.id)} onSub={() => onSub(m.id)} onShow={() => setPick(m)} active={pick?.id === m.id} />
        ))}
      </motion.ul>
    </motion.article>
  );
}
