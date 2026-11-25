// tira a tela de carregamento do index.html (#boot) quando a fonte do logo e a foto da capa estão prontas.
// mínimo de 0,8s desde a abertura (pra não só piscar na tela) e máximo de 2s (internet lenta não prende ninguém).
const MIN = 800, MAX = 2000;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

let done: Promise<void> | null = null;

export function hideBoot(): Promise<void> {
  if (done) return done; // StrictMode roda o efeito duas vezes
  const el = document.getElementById('boot');
  if (!el || document.documentElement.classList.contains('seen')) {
    el?.remove();
    return (done = Promise.resolve());
  }
  const hero = new Image();
  hero.src = 'img/cappuccino-croissant.jpg';
  const ready = Promise.all([document.fonts.load('400 50px "Pinyon Script"'), hero.decode()]).catch(() => undefined);
  done = Promise.race([Promise.all([ready, wait(MIN - performance.now())]), wait(MAX - performance.now())]).then(() => {
    try { sessionStorage.setItem('sc-boot', '1'); } catch { /* sem armazenamento: mostra de novo na próxima, sem problema */ }
    el.classList.add('out');
    setTimeout(() => el.remove(), 1000); // depois da cortina subir (.75s + .1s no index.html)
  });
  return done;
}
