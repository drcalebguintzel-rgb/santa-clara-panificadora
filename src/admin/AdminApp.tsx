import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown, ArrowUp, ExternalLink, Loader2, Lock, LogOut, Pencil, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import { CATEGORIES, type Category, type MenuItem } from '@/data/menu';
import { bySort, fromDraft, uniqueId, type Draft } from '@/lib/catalog';
import { assetUrl } from '@/lib/image';
import { brl } from '@/lib/order';
import { DEMO_EMAIL, DEMO_PASSWORD, repo, type Session } from '@/lib/repo';
import { ProductEditor, SITE_BASE } from './ProductEditor';
import { Confirm, Switch, useToasts } from './ui';

const CAT_LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label])) as Record<Category, string>;
const CAT_IMG = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.img])) as Record<Category, string>; // produto sem foto usa a da categoria

function Brand() {
  return <a className="logo" href={SITE_BASE}><span className="logo-mark">Sc</span><span className="logo-word"><b>Santa Clara</b><small>Panificadora &amp; Confeitaria</small></span></a>;
}

// site publicado sem banco ligado: ninguém entra (o modo demonstração só existe no npm run dev)
function NotConfigured() {
  return (
    <main className="gate">
      <div className="gate-card">
        <Brand />
        <h1><Lock size={22} aria-hidden /> Painel fechado</h1>
        <p>O painel do dono ainda não foi ligado ao banco de dados. Quando for, só quem tiver login autorizado entra.</p>
      </div>
    </main>
  );
}

function Login({ onSignIn, busy, error }: { onSignIn: (email: string, password: string) => void; busy: boolean; error?: string }) {
  const [email, setEmail] = useState(repo.mode === 'demo' ? DEMO_EMAIL : '');
  const [password, setPassword] = useState(repo.mode === 'demo' ? DEMO_PASSWORD : '');
  return (
    <main className="gate">
      <motion.form className="gate-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 20 }}
        onSubmit={(e) => { e.preventDefault(); onSignIn(email, password); }}>
        <Brand />
        <h1>Painel do cardápio</h1>
        <p>Entre com o login do dono para mudar produtos, preços, fotos e o que está esgotado.</p>
        <label className="field"><span>E-mail</span><input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="field"><span>Senha</span><input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <button className="btn" type="submit" disabled={busy}>{busy ? <Loader2 className="spin-icon" size={20} /> : <Lock size={18} />} Entrar</button>
        {error && <p className="gate-err" role="alert">{error}</p>}
        {repo.mode === 'demo' && <p className="demo-note"><b>Modo demonstração (só no seu computador):</b> o login fictício já vem preenchido. As mudanças ficam só neste navegador e não aparecem para os clientes.</p>}
      </motion.form>
    </main>
  );
}

function NoAccess({ s, onSignOut }: { s: Session; onSignOut: () => void }) {
  return (
    <main className="gate">
      <div className="gate-card">
        <Brand />
        <h1>Conta sem acesso</h1>
        <p><b>{s.email}</b> entrou, mas não está na lista de quem pode mexer no cardápio. Peça para incluir esse e-mail.</p>
        <button className="btn ghost" onClick={onSignOut}><LogOut size={18} /> Entrar com outra conta</button>
      </div>
    </main>
  );
}

export function AdminApp() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [loginErr, setLoginErr] = useState<string>();

  const refreshSession = useCallback(() => { repo.session().then(setSession).catch(() => setSession(null)); }, []);
  useEffect(() => { refreshSession(); return repo.onAuthChange(refreshSession); }, [refreshSession]);

  const signIn = async (email: string, password: string) => {
    setBusy(true); setLoginErr(undefined);
    try { await repo.signIn(email, password); } catch (e) { setLoginErr((e as Error).message); } finally { setBusy(false); }
  };
  const signOut = async () => { await repo.signOut(); setSession(null); };

  if (repo.mode === 'off') return <NotConfigured />;
  if (session === undefined) return <main className="gate"><Loader2 className="spin-icon" size={32} /></main>;
  if (!session) return <Login onSignIn={signIn} busy={busy} error={loginErr} />;
  if (!session.admin) return <NoAccess s={session} onSignOut={signOut} />;
  return <Dashboard session={session} onSignOut={signOut} />;
}

// topo do painel (uma seção só: o cardápio)
function Dashboard({ session, onSignOut }: { session: Session; onSignOut: () => void }) {
  return (
    <div className="admin">
      <header className="admin-top">
        <div className="wrap admin-top-in">
          <div className="admin-brand"><Brand /><span className="admin-tag">Painel</span>
            {repo.mode === 'demo' && <span className="demo-badge" title="As mudanças ficam só neste navegador">Demonstração</span>}</div>
          <div className="admin-user">
            <a className="btn ghost sm" href={SITE_BASE} target="_blank" rel="noopener"><ExternalLink size={16} /> Ver site</a>
            <span className="avatar" title={session.email}>{session.email[0].toUpperCase()}</span>
            <button className="icon-btn" onClick={onSignOut} aria-label="Sair"><LogOut size={18} /></button>
          </div>
        </div>
      </header>
      <MenuPage session={session} />
    </div>
  );
}

function MenuPage({ session }: { session: Session }) {
  const [items, setItems] = useState<MenuItem[] | null>(null);
  const [loadErr, setLoadErr] = useState<string>();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Category | 'tudo'>('tudo');
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [toDelete, setToDelete] = useState<MenuItem | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const { push, view: toasts } = useToasts();

  const load = useCallback(async () => {
    setLoadErr(undefined);
    try { setItems((await repo.list()).sort(bySort)); } catch (e) { setLoadErr((e as Error).message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (items ?? []).filter((m) => (cat === 'tudo' || m.category === cat) && (!term || `${m.name} ${m.desc}`.toLowerCase().includes(term)));
  }, [items, q, cat]);
  const canReorder = cat === 'tudo' && !q.trim();
  const stats = useMemo(() => {
    const a = items ?? [];
    return { total: a.length, on: a.filter((m) => m.available !== false).length, off: a.filter((m) => m.available === false).length };
  }, [items]);

  // muda na tela na hora e desfaz se o banco recusar
  async function optimistic(next: MenuItem[], run: () => Promise<void>, ok: string, id: string) {
    const before = items;
    setItems(next); setPending(id);
    try { await run(); push('ok', ok); } catch (e) { setItems(before); push('err', (e as Error).message); } finally { setPending(null); }
  }

  const toggle = (m: MenuItem, v: boolean) => {
    const p = { ...m, available: v };
    optimistic(items!.map((x) => (x.id === m.id ? p : x)), () => repo.update(p), v ? `${m.name} voltou à venda.` : `${m.name} marcado como esgotado.`, m.id);
  };

  const move = (m: MenuItem, dir: -1 | 1) => {
    const a = [...items!], i = a.findIndex((x) => x.id === m.id), j = i + dir;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    const next = a.map((x, k) => ({ ...x, sort: (k + 1) * 10 }));
    optimistic(next, () => repo.reorder(next.map((x) => x.id)), 'Ordem atualizada no site.', m.id);
  };

  async function save(d: Draft) {
    const all = items ?? [];
    try {
      if (editing) {
        const p = fromDraft(d, editing.id, editing.sort ?? 0);
        await repo.update(p);
        setItems(all.map((x) => (x.id === p.id ? p : x)));
        push('ok', `${p.name} salvo. O site já mostra a mudança.`);
      } else {
        const p = fromDraft(d, uniqueId(d.name, all.map((x) => x.id)), Math.max(0, ...all.map((x) => x.sort ?? 0)) + 10);
        await repo.create(p);
        setItems([...all, p]);
        push('ok', `${p.name} adicionado ao cardápio.`);
      }
      setEditorOpen(false);
    } catch (e) { push('err', (e as Error).message); }
  }

  async function confirmDelete() {
    const m = toDelete!;
    setToDelete(null);
    optimistic(items!.filter((x) => x.id !== m.id), () => repo.remove(m.id), `${m.name} saiu do cardápio.`, m.id);
  }

  const openEditor = (m: MenuItem | null) => { setEditing(m); setEditorOpen(true); };

  return (
    <>
      <main className="wrap admin-main">
        <div className="admin-head">
          <div>
            <p className="eyebrow"><b>Cardápio</b> / {session.name ?? session.email}</p>
            <h1 className="h2">Seus produtos</h1>
          </div>
          <button className="btn" onClick={() => openEditor(null)}><Plus size={20} /> Novo produto</button>
        </div>

        <div className="stats">
          {[['Produtos', stats.total], ['À venda', stats.on], ['Esgotados', stats.off]].map(([l, v], i) => (
            <motion.div key={l} className="stat" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .06 }}>
              <span>{l}</span><strong>{items ? v : '–'}</strong>
            </motion.div>
          ))}
        </div>

        <div className="toolbar">
          <label className="search"><Search size={18} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar produto" aria-label="Buscar produto" /></label>
          <div className="chips" role="tablist" aria-label="Categorias">
            {[{ id: 'tudo', label: 'Tudo' }, ...CATEGORIES].map((c) => (
              <button key={c.id} role="tab" aria-selected={cat === c.id} className={`chip ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id as Category | 'tudo')}>{c.label}</button>
            ))}
          </div>
        </div>

        {loadErr ? (
          <div className="state"><p>{loadErr}</p><button className="btn" onClick={load}><RefreshCw size={18} /> Tentar de novo</button></div>
        ) : !items ? (
          <ul className="plist">{[0, 1, 2, 3].map((i) => <li key={i} className="prow skeleton" />)}</ul>
        ) : shown.length === 0 ? (
          <div className="state"><p>{items.length ? 'Nenhum produto com esse filtro.' : 'O cardápio está vazio. Comece criando o primeiro produto.'}</p>
            {!items.length && <button className="btn" onClick={() => openEditor(null)}><Plus size={18} /> Novo produto</button>}</div>
        ) : (
          <motion.ul className="plist" layout>
            <AnimatePresence initial={false}>
              {shown.map((m, i) => (
                <motion.li key={m.id} layout className={`prow ${m.available === false ? 'off' : ''}`}
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 10) * .03 } }} exit={{ opacity: 0, x: -40 }}>
                  <div className="order">{canReorder && <>
                    <button className="icon-btn sm" onClick={() => move(m, -1)} disabled={i === 0 || !!pending} aria-label={`Subir ${m.name}`}><ArrowUp size={15} /></button>
                    <button className="icon-btn sm" onClick={() => move(m, 1)} disabled={i === shown.length - 1 || !!pending} aria-label={`Descer ${m.name}`}><ArrowDown size={15} /></button>
                  </>}</div>
                  <img className="pthumb" src={assetUrl(m.img ?? CAT_IMG[m.category], SITE_BASE)} alt="" loading="lazy" />
                  <div className="pinfo">
                    <strong>{m.name}{m.tag && <em className="ptag">{m.tag}</em>}</strong>
                    <span>{m.desc}</span>
                    <small>{CAT_LABEL[m.category]} · {brl(m.price)} / {m.unit}</small>
                  </div>
                  <div className="pavail">
                    <Switch on={m.available !== false} onChange={(v) => toggle(m, v)} label={`${m.name} à venda`} disabled={pending === m.id} />
                    <small>{m.available === false ? 'Esgotado' : 'À venda'}</small>
                  </div>
                  <div className="pactions">
                    <button className="icon-btn" onClick={() => openEditor(m)} aria-label={`Editar ${m.name}`}><Pencil size={17} /></button>
                    <button className="icon-btn danger" onClick={() => setToDelete(m)} aria-label={`Excluir ${m.name}`}><Trash2 size={17} /></button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}
        {!canReorder && items && items.length > 1 && <p className="hint">Para mudar a ordem, limpe a busca e escolha "Tudo".</p>}
      </main>

      <ProductEditor open={editorOpen} product={editing} onClose={() => setEditorOpen(false)} onSave={save} />
      <Confirm open={!!toDelete} danger title={`Excluir ${toDelete?.name ?? ''}?`} action="Excluir"
        body={<p>O produto some do site na hora e não dá para desfazer. Se ele só acabou hoje, use o interruptor <b>À venda</b> em vez de excluir.</p>}
        onCancel={() => setToDelete(null)} onConfirm={confirmDelete} />
      {toasts}
    </>
  );
}
