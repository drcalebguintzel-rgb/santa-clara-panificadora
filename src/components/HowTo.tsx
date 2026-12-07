import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Bike, Check, Store } from 'lucide-react';
import { ease } from '@/lib/motion';

// "Como pedir" em scrollytelling: o celular fica parado (sticky) e muda de tela conforme cada passo passa pelo meio da tela.
const STEPS = [
  { title: 'Escolha no cardápio', text: 'Toque no + de cada item. O carrinho guarda tudo neste aparelho, mesmo se você fechar a página.' },
  { title: 'Diga como quer receber', text: 'Retirada na loja ou entrega, forma de pagamento e, se for encomenda, o dia e o horário.' },
  { title: 'Envie pelo WhatsApp', text: 'O pedido chega pronto e organizado. A gente confirma valor e horário por lá, antes de preparar.' },
];

const SCREENS = [
  <div className="ph-list" key="0">
    <p className="ph-title">Seu pedido</p>
    <p><span>6x Pão francês</span><b>R$ 6,00</b></p>
    <p><span>4x Pão de queijo</span><b>R$ 14,00</b></p>
    <p><span>1x Cappuccino</span><b>R$ 9,00</b></p>
    <p className="ph-total"><span>Total</span><b>R$ 29,00</b></p>
  </div>,
  <div className="ph-list" key="1">
    <p className="ph-title">Como você quer receber?</p>
    <div className="ph-seg"><span className="on"><Store size={14} /> Retirada</span><span><Bike size={14} /> Entrega</span></div>
    <p className="ph-field">Nome<span>Maria</span></p>
    <p className="ph-field">Pagamento<span>Pix</span></p>
  </div>,
  <div className="ph-chat" key="2">
    <p className="ph-bubble"><b>NOVO PEDIDO · Santa Clara</b><br />Cliente: Maria<br />Retirada na loja<br />6x Pão francês<br />4x Pão de queijo<br />1x Cappuccino<br /><b>Total estimado: R$ 29,00</b></p>
    <p className="ph-ok"><Check size={14} /> Enviado</p>
  </div>,
];

export function HowTo() {
  const [step, setStep] = useState(0);
  return (
    <section id="como-pedir" className="sec howto" aria-labelledby="como-pedir-t">
      <header className="wrap howto-head">
        <p className="eyebrow">Como pedir</p>
        <h2 id="como-pedir-t">Três toques e o pedido está feito.</h2>
      </header>
      <div className="wrap howto-grid">
        <div className="howto-visual" aria-hidden>
          <div className="phone">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={step} className="ph-screen" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: .35, ease }}>
                {SCREENS[step]}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <div>
          <ol className="howto-steps">
            {STEPS.map((s, i) => (
              <motion.li key={s.title} className={i === step ? 'on' : ''} onViewportEnter={() => setStep(i)} viewport={{ amount: .6 }}>
                <b>{String(i + 1).padStart(2, "0")}</b>
                <div><h3>{s.title}</h3><p>{s.text}</p></div>
              </motion.li>
            ))}
          </ol>
          <a className="btn pill" href="#cardapio">Começar meu pedido <i className="arr" aria-hidden><ArrowRight size={16} /></i></a>
        </div>
      </div>
    </section>
  );
}
