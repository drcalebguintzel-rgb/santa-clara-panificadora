import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

// rolagem suave com inércia (Lenis). Desligada com "reduzir movimento": aí fica a rolagem normal do aparelho.
// Links "#secao" do próprio site rolam suave; os outros "#" (rotas das políticas) seguem normais.
let lenis: Lenis | null = null;

// gaveta do carrinho aberta: a página de trás não pode rolar
// pulo instantâneo (troca de tela): passa pelo Lenis quando ele está ligado, senão a posição dele fica velha
export const jumpTo = (t: HTMLElement | null) => (lenis ? lenis.scrollTo(t ?? 0, { immediate: true, force: true }) : t ? t.scrollIntoView() : scrollTo(0, 0));

export const pauseScroll = (paused: boolean) => (paused ? lenis?.stop() : lenis?.start());

export function startSmoothScroll(): () => void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const l = (lenis = new Lenis({ autoRaf: true, lerp: .12 }));
  const onClick = (e: MouseEvent) => {
    const a = (e.target as Element).closest?.('a[href^="#"]');
    const id = a?.getAttribute('href')!.slice(1);
    const el = id ? document.getElementById(id) : null;
    if (!el) return;
    e.preventDefault();
    history.pushState(null, '', `#${id}`);
    l.scrollTo(el); // o Lenis já desconta o scroll-padding-top do CSS (topo fixo)
  };
  document.addEventListener('click', onClick);
  return () => { document.removeEventListener('click', onClick); l.destroy(); lenis = null; };
}
