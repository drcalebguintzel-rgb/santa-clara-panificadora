// Loja aberta agora? No horário de Guaíra (Brasília, sem horário de verão). Feriados não entram.
// HORÁRIO DE EXEMPLO: o Facebook diz "sempre aberto"; confirmar com o dono e trocar aqui.
// Índice 0 = domingo. Cada dia: [abre, fecha] em minutos desde 0h, ou null se fechado.
export const SCHEDULE: ([number, number] | null)[] = [
  [7 * 60, 12 * 60], // domingo
  [6 * 60 + 30, 19 * 60], [6 * 60 + 30, 19 * 60], [6 * 60 + 30, 19 * 60], [6 * 60 + 30, 19 * 60], [6 * 60 + 30, 19 * 60], // seg a sex
  [6 * 60 + 30, 19 * 60], // sábado
];

const DAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export const hhmm = (m: number) => `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`;

export function status(now: Date = new Date()): { open: boolean; label: string } {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
    .formatToParts(now).map((x) => [x.type, x.value]));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
  const min = +p.hour * 60 + +p.minute;
  const today = SCHEDULE[day];
  if (today && min >= today[0] && min < today[1]) {
    const left = today[1] - min;
    return { open: true, label: left <= 60 ? `Aberto · fecha em ${left} min` : `Aberto agora · até as ${hhmm(today[1])}` };
  }
  if (today && min < today[0]) return { open: false, label: `Fechado · abre hoje às ${hhmm(today[0])}` };
  for (let d = 1; d <= 7; d++) {
    const s = SCHEDULE[(day + d) % 7];
    if (s) return { open: false, label: `Fechado · abre ${d === 1 ? 'amanhã' : DAYS[(day + d) % 7]} às ${hhmm(s[0])}` };
  }
  return { open: false, label: 'Fechado' };
}
