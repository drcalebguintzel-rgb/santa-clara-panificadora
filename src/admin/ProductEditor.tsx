import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { Row } from '@/components/Menu';
import { CATEGORIES, type MenuItem } from '@/data/menu';
import { fromDraft, slugify, toDraft, UNITS, validate, type Draft, type DraftErrors } from '@/lib/catalog';
import { assetUrl, shrinkImage } from '@/lib/image';
import { repo } from '@/lib/repo';
import { Confirm, Switch } from './ui';

const EMPTY: Draft = { name: '', desc: '', price: '', unit: 'unidade', category: 'paes', tag: '', img: '', available: true };
// etiquetas só com o que dá para provar (sem "mais pedido" inventado)
const TAGS = ['Novidade', 'Por encomenda', 'Só hoje', 'Natal', 'Economize', 'Presente'];
export const SITE_BASE = new URL('../', location.href).href;
const PLACEHOLDER = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#3b2414"/><text x="200" y="210" fill="#d9c9b2" font-family="sans-serif" font-size="28" font-weight="700" text-anchor="middle">sua foto aqui</text></svg>')}`;

type Props = {
  open: boolean;
  product: MenuItem | null; // null = produto novo
  onClose: () => void;
  onSave: (draft: Draft) => Promise<void>;
};

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className={`field ${error ? 'bad' : ''}`}>
      <span>{label}</span>
      {children}
      {hint && !error && <small className="field-hint">{hint}</small>}
      <AnimatePresence>{error && <motion.em initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>{error}</motion.em>}</AnimatePresence>
    </label>
  );
}

export function ProductEditor({ open, product, onClose, onSave }: Props) {
  const initial = useMemo(() => (product ? toDraft(product) : EMPTY), [product]);
  const [d, setD] = useState<Draft>(initial);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [askDiscard, setAskDiscard] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const firstRef = useRef<HTMLInputElement>(null);

  useEffect(() => { if (open) { setD(initial); setErrors({}); setTimeout(() => firstRef.current?.focus(), 250); } }, [open, initial]);
  const dirty = JSON.stringify(d) !== JSON.stringify(initial);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => { setD((x) => ({ ...x, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };
  const close = () => (dirty && !saving ? setAskDiscard(true) : onClose());

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && !askDiscard) close(); };
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  });

  async function pickPhoto(file?: File) {
    if (!file) return;
    setUploading(true);
    try {
      const blob = await shrinkImage(file);
      // shortcut: a foto sobe antes de salvar; se o dono cancelar, ela fica sem uso no Storage (não aparece no site)
      set('img', await repo.upload(blob, product?.id ?? (slugify(d.name) || 'produto')));
    } catch (e) {
      setErrors((x) => ({ ...x, img: (e as Error).message }));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function save() {
    const e = validate(d);
    setErrors(e);
    if (Object.keys(e).length) { document.querySelector('.editor .field.bad, .editor .photo-pick.bad')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    setSaving(true);
    try { await onSave(d); } finally { setSaving(false); }
  }

  const preview = { ...fromDraft({ ...d, price: d.price || '0' }, 'previa', 0), name: d.name || 'Nome do produto', desc: d.desc || 'A descrição aparece aqui.', img: assetUrl(d.img || (CATEGORIES.find((c) => c.id === d.category)?.img ?? ''), SITE_BASE) || PLACEHOLDER }; // sem foto: a da categoria, como no site

  return (
    <>
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="backdrop" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.aside className="drawer editor" role="dialog" aria-modal="true" aria-labelledby="editor-title"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 380, damping: 36 }}>
              <header className="drawer-head">
                <button className="icon-btn" onClick={close} aria-label="Fechar editor"><X size={22} /></button>
                <h2 id="editor-title">{product ? 'Editar produto' : 'Novo produto'}</h2>
                {dirty && <span className="pill-count">não salvo</span>}
              </header>

              <div className="drawer-body editor-body">
                <div className="editor-grid">
                  <div className="editor-form">
                    <div className={`photo-pick ${errors.img ? 'bad' : ''}`}>
                      <button type="button" className="photo-btn" onClick={() => fileRef.current?.click()} disabled={uploading}
                        aria-label={d.img ? 'Trocar foto' : 'Escolher foto'}>
                        {d.img ? <img src={assetUrl(d.img, SITE_BASE)} alt="" /> : <ImagePlus size={34} />}
                        <span className="photo-cta">{uploading ? <><Loader2 className="spin-icon" size={18} /> Preparando foto…</> : d.img ? 'Trocar foto' : 'Escolher foto'}</span>
                      </button>
                      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => pickPhoto(e.target.files?.[0])} />
                      <small className="field-hint">Opcional: sem foto, o site mostra a foto da categoria. A gente reduz o tamanho sozinho.</small>
                      {errors.img && <em className="err">{errors.img}</em>}
                    </div>

                    <Field label="Nome" error={errors.name}>
                      <input ref={firstRef} value={d.name} maxLength={80} onChange={(e) => set('name', e.target.value)} placeholder="ex.: Cuca de uva" />
                    </Field>
                    <Field label="Descrição" error={errors.desc} hint={`${d.desc.length}/240`}>
                      <textarea value={d.desc} maxLength={240} rows={3} onChange={(e) => set('desc', e.target.value)} placeholder="Uma frase que dá vontade de pedir." />
                    </Field>

                    <div className="row2">
                      <Field label="Preço" error={errors.price}>
                        <div className="money"><span>R$</span><input value={d.price} inputMode="decimal" onChange={(e) => set('price', e.target.value.replace(/[^\d.,]/g, ''))} placeholder="0,00" /></div>
                      </Field>
                      <Field label="Vendido por" error={errors.unit}>
                        <input value={d.unit} list="units" maxLength={30} onChange={(e) => set('unit', e.target.value)} />
                        <datalist id="units">{UNITS.map((u) => <option key={u} value={u} />)}</datalist>
                      </Field>
                    </div>

                    <div className="field">
                      <span>Categoria</span>
                      <div className="chips" role="radiogroup" aria-label="Categoria">
                        {CATEGORIES.map((c) => (
                          <button key={c.id} type="button" role="radio" aria-checked={d.category === c.id} className={`chip ${d.category === c.id ? 'on' : ''}`} onClick={() => set('category', c.id)}>{c.label}</button>
                        ))}
                      </div>
                    </div>

                    <Field label="Etiqueta (opcional)" error={errors.tag} hint="Aparece num selo em cima da foto.">
                      <input value={d.tag} list="tags" maxLength={30} onChange={(e) => set('tag', e.target.value)} placeholder="ex.: Novidade" />
                      <datalist id="tags">{TAGS.map((t) => <option key={t} value={t} />)}</datalist>
                    </Field>

                    <div className="avail">
                      <div><strong>À venda hoje</strong><small>Desligado, aparece como "Esgotado hoje" e não entra no carrinho.</small></div>
                      <Switch on={d.available} onChange={(v) => set('available', v)} label="À venda hoje" />
                    </div>
                  </div>

                  <div className="editor-preview" aria-hidden>
                    <span className="field-label">Como fica no site</span>
                    <div className="col preview-col">
                      <figure className="col-photo"><img className="on" src={preview.img} alt="" /></figure>
                      <ul className="rows"><Row item={preview} qty={0} onAdd={() => {}} onSub={() => {}} /></ul>
                    </div>
                  </div>
                </div>
              </div>

              <footer className="drawer-foot editor-foot">
                <button className="btn ghost" onClick={close}>Cancelar</button>
                <button className="btn" onClick={save} disabled={saving || uploading}>
                  {saving ? <><Loader2 className="spin-icon" size={18} /> Salvando…</> : product ? 'Salvar alterações' : 'Criar produto'}
                </button>
              </footer>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
      <Confirm open={askDiscard} title="Descartar alterações?" body="O que você mudou neste produto ainda não foi salvo." action="Descartar"
        danger onCancel={() => setAskDiscard(false)} onConfirm={() => { setAskDiscard(false); onClose(); }} />
    </>
  );
}
