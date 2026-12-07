import type { PointerEvent } from 'react';
import type { Variants } from 'motion/react';

// animações de entrada ao rolar a tela; com "reduzir movimento" ligado o MotionConfig tira o deslocamento
export const ease = [.16, 1, .3, 1] as const;

// aparece quando ~20% do bloco entra na tela e some de novo quando sai (rolando pra cima ou pra baixo)
// animate 'hidden' é o estado de repouso: sem ele o motion não sabe pra onde voltar quando o bloco sai da tela
export const inView = { initial: 'hidden', animate: 'hidden', whileInView: 'show', viewport: { once: false, amount: .2 } } as const;

export const rise: Variants = {
  hidden: { opacity: 0, y: 36 },
  show: { opacity: 1, y: 0, transition: { duration: .9, ease } },
};

// foto que "abre" de cima pra baixo
export const unveil: Variants = {
  hidden: { clipPath: 'inset(0 0 100% 0)' },
  show: { clipPath: 'inset(0 0 0% 0)', transition: { duration: 1.1, ease } },
};

// rolar a página com o mouse parado também dispara enter/leave; só conta mouse que se mexeu de verdade
export const moved = (e: PointerEvent) => e.pointerType === 'mouse' && (e.movementX !== 0 || e.movementY !== 0);

// texto por máscara: cada palavra sobe de dentro de uma "janela" que corta o que passa da linha
export const maskWord: Variants = {
  hidden: { y: '110%' },
  show: { y: '0%', transition: { duration: .9, ease } },
};

// pai que solta os filhos um depois do outro
export const group = (stagger = .08, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});
