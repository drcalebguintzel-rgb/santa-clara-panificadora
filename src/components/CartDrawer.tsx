import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Bike, MessageCircle, PartyPopper, Plus, ShoppingBag, Store, Trash2, X } from 'lucide-react';
import { Stepper } from '@/components/Menu';
import type { MenuItem } from '@/data/menu';
import { ADDRESS, brl, count, hasOrder, lines, message, suggest, total, validate, waLink, type Cart, type OrderInfo } from '@/lib/order';
import { pauseScroll } from '@/lib/smooth';

const spring = { type: 'spring' as const, stiffness: 380, damping: 34 };

type Props = {
  menu: MenuItem[]; open: boolean; onClose: () => void; cart: Cart;
  onAdd: (id: string) => void; onSub: (id: string) => void; onRemove: (id: string) => void; onClear: () => void;
  info: OrderInfo; setInfo: (f: (i: OrderInfo) => OrderInfo) => void;
};

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className={`field ${error ? 'bad' : ''}`}>
      <span>{label}</span>
      {children}
      {error && <em role="alert">{error}</em>}
    </label>
  );
}

function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: React.ReactNode }[]; onChange: (v: T) => void; label: string }) {
  return (
    // setas trocam a opção (padrão de radiogroup); só a marcada entra no Tab
    <div className="seg" role="radiogroup" aria-label={label} onKeyDown={(e) => {
      const step = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
      if (!step) return;
      e.preventDefault();
      const i = (options.findIndex((o) => o.id === value) + step + options.length) % options.length;
      onChange(options[i].id);
      (e.currentTarget.children[i] as HTMLElement).focus();
    }}>
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} tabIndex={value === o.id ? 0 : -1} className={value === o.id ? 'on' : ''} onClick={() => onChange(o.id)}>{o.label}</button>
      ))}
    </div>
  );
}

// amanhã no fuso do aparelho, no formato do <input type="date">: encomenda não é pra hoje
const tomorrow = () => { const d = new Date(Date.now() + 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export function CartDrawer({ menu, open, onClose, cart, onAdd, onSub, onRemove, onClear, info, setInfo }: Props) {
  const [errors, setErrors] = useState<ReturnType<typeof validate>>({});
  const [sent, setSent] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const ls = lines(cart, menu), n = count(cart, menu), extras = suggest(cart, menu), order = hasOrder(cart, menu);
  const set = <K extends keyof OrderInfo>(k: K) => (v: OrderInfo[K]) => { setInfo((i) => ({ ...i, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };
  const input = (k: 'name' | 'time' | 'address' | 'district' | 'reference' | 'change' | 'date') => ({
    value: info[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(k)(e.target.value),
  });
  // data só vai na mensagem quando tem encomenda no carrinho
  const final = order ? info : { ...info, date: '' };

  useEffect(() => {
    if (!open) return;
    setSent(false);
    closeRef.current?.focus();
    // Esc fecha; Tab fica preso dentro da gaveta (teclado não "vaza" pra página de trás)
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onClose();
      if (e.key !== 'Tab') return;
      const f = [...document.querySelectorAll<HTMLElement>('.drawer button, .drawer input, .drawer textarea, .drawer a[href]')].filter((el) => !el.hasAttribute('disabled'));
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.documentElement.style.overflow = 'hidden';
    pauseScroll(true);
    addEventListener('keydown', esc);
    return () => { removeEventListener('keydown', esc); document.documentElement.style.overflow = ''; pauseScroll(false); };
  }, [open, onClose]);

  const send = () => {
    const e = validate(info, order);
    setErrors(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => document.querySelector('.drawer .field.bad')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
      return;
    }
    window.open(waLink(message(cart, menu, final)), '_blank', 'noopener');
    setSent(true);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={spring}>
            <header className="drawer-head">
              <h2 id="cart-title">Seu pedido</h2>
              <span className="count-pill">{n} {n === 1 ? 'item' : 'itens'}</span>
              <button ref={closeRef} className="icon-btn" onClick={onClose} aria-label="Fechar carrinho"><X size={22} /></button>
            </header>

            <div className="drawer-body" data-lenis-prevent>
              {sent ? (
                <motion.div className="done" initial={{ opacity: 0, scale: .95 }} animate={{ opacity: 1, scale: 1 }} transition={spring}>
                  <PartyPopper size={44} className="done-icon" />
                  <h3>Pedido pronto no WhatsApp!</h3>
                  <p>Abrimos a conversa com a lista montada. É só tocar em <b>enviar</b> lá no WhatsApp. A gente confirma valor e horário por lá.</p>
                  <button className="btn" onClick={() => window.open(waLink(message(cart, menu, final)), '_blank', 'noopener')}><MessageCircle size={18} /> Abrir de novo</button>
                  <button className="btn ghost" onClick={() => { onClear(); onClose(); }}>Começar um pedido novo</button>
                  <button className="link-btn" onClick={() => setSent(false)}><ArrowLeft size={16} /> Voltar e editar</button>
                </motion.div>
              ) : n === 0 ? (
                <div className="empty">
                  <img src="img/cappuccino-croissant.jpg" alt="" />
                  <h3>Seu carrinho está vazio</h3>
                  <p>Que tal começar por um pão quentinho?</p>
                  <a className="btn" href="#cardapio" onClick={onClose}>Ver o cardápio</a>
                </div>
              ) : (
                <>
                  <ul className="clist">
                    <AnimatePresence initial={false}>
                      {ls.map(({ item, qty, subtotal }) => (
                        <motion.li key={item.id} layout initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60, height: 0, paddingBlock: 0 }}>
                          <div className="cinfo">
                            <strong>{item.name}</strong>
                            <span>{brl(item.price)} / {item.unit}</span>
                            <b>{brl(subtotal)}</b>
                          </div>
                          <Stepper qty={qty} name={item.name} onAdd={() => onAdd(item.id)} onSub={() => onSub(item.id)} />
                          <button className="icon-btn sm" onClick={() => onRemove(item.id)} aria-label={`Remover ${item.name}`}><Trash2 size={16} /></button>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                  <a className="link-btn" href="#cardapio" onClick={onClose}><ShoppingBag size={16} /> Adicionar mais itens</a>

                  {extras.length > 0 && (
                    <section className="extras" aria-labelledby="extras-title">
                      <h3 id="extras-title">Pra acompanhar</h3>
                      <div className="xgrid">
                        {extras.map((m) => (
                          <button key={m.id} type="button" className="xcard" onClick={() => onAdd(m.id)} aria-label={`Adicionar ${m.name}, ${brl(m.price)}`}>
                            <strong>{m.name}</strong>
                            <span>{brl(m.price)} <Plus size={14} strokeWidth={3} aria-hidden /></span>
                          </button>
                        ))}
                      </div>
                    </section>
                  )}

                  {order && (
                    <fieldset className="cblock">
                      <legend>Quando é a encomenda?</legend>
                      <div className="two">
                        <Field label="Dia" error={errors.date}><input type="date" min={tomorrow()} {...input('date')} /></Field>
                        <Field label="Horário (opcional)"><input {...input('time')} placeholder="ex.: 15h" /></Field>
                      </div>
                      <p className="hint">Bolo decorado e salgados de festa: quanto antes avisar, melhor. A gente confirma o prazo no WhatsApp.</p>
                    </fieldset>
                  )}

                  <fieldset className="cblock">
                    <legend>Como você quer receber?</legend>
                    <Segmented label="Retirada ou entrega" value={info.mode} onChange={set('mode')}
                      options={[{ id: 'retirada', label: <><Store size={18} /> Retirada</> }, { id: 'entrega', label: <><Bike size={18} /> Entrega</> }]} />
                    {info.mode === 'retirada' ? (
                      <>
                        <p className="hint">Na loja: {ADDRESS}, Guaíra.</p>
                        {!order && <Field label="Que horas você passa? (opcional)"><input {...input('time')} placeholder="ex.: 17h" /></Field>}
                      </>
                    ) : (
                      <>
                        <Field label="Rua e número" error={errors.address}><input {...input('address')} autoComplete="street-address" placeholder="ex.: Rua Bandeirantes, 120" /></Field>
                        <Field label="Bairro" error={errors.district}><input {...input('district')} placeholder="ex.: Centro" /></Field>
                        <Field label="Ponto de referência (opcional)"><input {...input('reference')} placeholder="ex.: perto da praça" /></Field>
                        <p className="hint">A taxa de entrega a gente confirma no WhatsApp.</p>
                      </>
                    )}
                  </fieldset>

                  <fieldset className="cblock">
                    <legend>Seus dados</legend>
                    <Field label="Seu nome" error={errors.name}><input {...input('name')} autoComplete="name" placeholder="Como a gente te chama?" /></Field>
                    <span className="field-label">Pagamento</span>
                    <Segmented label="Pagamento" value={info.payment} onChange={set('payment')}
                      options={[{ id: 'pix', label: 'Pix' }, { id: 'cartao', label: 'Cartão' }, { id: 'dinheiro', label: 'Dinheiro' }]} />
                    {info.payment === 'dinheiro' && <Field label="Troco para quanto? (opcional)"><input {...input('change')} inputMode="decimal" placeholder="ex.: R$ 50" /></Field>}
                    <Field label="Observações (opcional)">
                      <textarea value={info.notes} onChange={(e) => set('notes')(e.target.value)} rows={3} placeholder={order ? 'ex.: bolo de chocolate com morango, escrito "Parabéns Ana"' : 'ex.: pão bem moreninho'} />
                    </Field>
                  </fieldset>
                </>
              )}
            </div>

            {!sent && n > 0 && (
              <footer className="drawer-foot">
                <div className="sum">
                  <span>Total estimado{info.mode === 'entrega' && <small> + taxa de entrega, combinada no WhatsApp antes de confirmar</small>}</span>
                  <strong>{brl(total(cart, menu))}</strong>
                </div>
                <button className="btn send" onClick={send}><MessageCircle size={20} /> Enviar pedido no WhatsApp</button>
                <p className="privacy">Seus dados vão só na mensagem do WhatsApp. O site não guarda nada; o carrinho fica salvo apenas neste aparelho. <a href="#privacidade" onClick={onClose}>Política de privacidade</a></p>
              </footer>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
