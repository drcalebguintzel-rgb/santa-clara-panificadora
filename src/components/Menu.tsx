import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus } from 'lucide-react';
import { CATEGORIES, type Category, type MenuItem } from '@/data/menu';
import { brl, type Cart } from '@/lib/order';

const spring = { type: 'spring' as const, stiffness: 420, damping: 30 };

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
export function Row({ item, qty, onAdd, onSub }: { item: MenuItem; qty: number; onAdd: () => void; onSub: () => void }) {
  const out = item.available === false;
  return (
    <li className={`row ${qty ? 'picked' : ''} ${out ? 'out' : ''}`}>
      <div className="row-main">
        <p className="row-line"><strong>{item.name}</strong><span className="dots" aria-hidden /><span className="row-price">{brl(item.price)}</span></p>
        <p className="row-desc">{item.desc} <small>· {item.unit}</small>{out ? <em className="tag out">Esgotado hoje</em> : item.tag && <em className="tag">{item.tag}</em>}</p>
      </div>
      {!out && <Stepper qty={qty} name={item.name} onAdd={onAdd} onSub={onSub} />}
    </li>
  );
}

export function Column({ cat, menu, cart, onAdd, onSub }: { cat: Category; menu: MenuItem[]; cart: Cart; onAdd: (id: string) => void; onSub: (id: string) => void }) {
  const c = CATEGORIES.find((x) => x.id === cat)!;
  return (
    <article className="col">
      <figure className="col-photo">
        <img src={c.img} alt="" loading="lazy" />
        <figcaption className="script">{c.label}</figcaption>
      </figure>
      <ul className="rows">
        {menu.filter((m) => m.category === cat).map((m) => (
          <Row key={m.id} item={m} qty={cart[m.id] ?? 0} onAdd={() => onAdd(m.id)} onSub={() => onSub(m.id)} />
        ))}
      </ul>
    </article>
  );
}
