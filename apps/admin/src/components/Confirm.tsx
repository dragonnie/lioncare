/**
 * 确认对话框(替代原生 confirm()):居中浮层 + 遮罩,
 * 进入/退出均有过渡,支持 Esc 取消、Enter 直接确认。
 * 用法:const { ask, element } = useConfirm(); ask({ title, body?, danger?, action });
 */
import { useEffect, useRef, useState } from 'react';

export type ConfirmRequest = {
  title: string;
  body?: string;
  danger?: boolean;
  confirmLabel?: string;
  cancelLabel?: string;
  action: () => void;
};

export function useConfirm() {
  const [req, setReq] = useState<ConfirmRequest | null>(null);
  const ask = (r: ConfirmRequest) => setReq(r);
  const resolve = (ok: boolean) => {
    if (ok && req) req.action();
    setReq(null);
  };
  const element = <ConfirmDialog req={req} onResolve={resolve} />;
  return { ask, element };
}

export function ConfirmDialog({ req, onResolve }: {
  req: ConfirmRequest | null; onResolve: (ok: boolean) => void;
}) {
  // 保留最近一次 req 以支撑退出过渡
  const [shown, setShown] = useState<ConfirmRequest | null>(null);
  const [inCls, setInCls] = useState(false);
  const okRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (req) {
      setShown(req);
      const raf = requestAnimationFrame(() => requestAnimationFrame(() => setInCls(true)));
      return () => cancelAnimationFrame(raf);
    }
    setInCls(false);
    const t = setTimeout(() => setShown(null), 180);
    return () => clearTimeout(t);
  }, [req]);

  useEffect(() => {
    if (req) okRef.current?.focus();
  }, [shown]);

  // Esc 取消
  useEffect(() => {
    if (!req) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onResolve(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [req]);

  if (!shown) return null;
  return (
    <div className={`modal-mask${inCls ? ' in' : ''}`} role="presentation"
         onClick={e => { if (e.target === e.currentTarget) onResolve(false); }}>
      <div className={`modal${inCls ? ' in' : ''}`} role="dialog" aria-modal="true"
           aria-label={shown.title}>
        <div className="modal-title">{shown.title}</div>
        {shown.body && <div className="modal-body">{shown.body}</div>}
        <div className="modal-actions">
          <button type="button" className="btn ghost" onClick={() => onResolve(false)}>
            {shown.cancelLabel ?? '取消'}
          </button>
          <button ref={okRef} type="button"
                  className={`btn${shown.danger ? ' danger' : ''}`}
                  onClick={() => onResolve(true)}>
            {shown.confirmLabel ?? '确定'}
          </button>
        </div>
      </div>
    </div>
  );
}
