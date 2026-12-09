// Peças pequenas do painel: interruptor, aviso flutuante (toast) e janela de confirmação.
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, Check, X } from 'lucide-react';

export function Switch({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled}
      className={`switch ${on ? 'on' : ''}`} onClick={() => onChange(!on)}>
      <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 32 }} />
    </button>
  );
}

type Toast = { id: number; kind: 'ok' | 'err'; text: string };
export function useToasts() {
  const [toasts, set] = useState<Toast[]>([]);
  const push = useCallback((kind: Toast['kind'], text: string) => {
    const id = Date.now() + Math.random();
    set((t) => [...t, { id, kind, text }]);
    setTimeout(() => set((t) => t.filter((x) => x.id !== id)), kind === 'err' ? 6000 : 3200);
  }, []);
  const view = (
    <div className="toasts" role="status" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} className={`toast ${t.kind}`} layout
            initial={{ opacity: 0, y: 24, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 60 }}>
            {t.kind === 'ok' ? <Check size={18} /> : <AlertTriangle size={18} />}<span>{t.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
  return { push, view };
}

export function Confirm({ open, title, body, action, danger, onCancel, onConfirm }: {
  open: boolean; title: string; body: ReactNode; action: string; danger?: boolean; onCancel: () => void; onConfirm: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [open, onCancel]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="modal-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCancel}>
          <motion.div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title"
            initial={{ scale: .92, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: .95, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }} onClick={(e) => e.stopPropagation()}>
            <button className="icon-btn sm modal-x" onClick={onCancel} aria-label="Fechar"><X size={16} /></button>
            <h2 id="confirm-title">{title}</h2>
            <div className="modal-body">{body}</div>
            <div className="modal-actions">
              <button ref={cancelRef} className="btn ghost" onClick={onCancel}>Cancelar</button>
              <button className={`btn ${danger ? 'danger' : ''}`} onClick={onConfirm}>{action}</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
