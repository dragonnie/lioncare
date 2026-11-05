/**
 * 自定义下拉选择(替代原生 <select>):role=listbox / option、键盘导航、
 * 点外部关闭、可选搜索过滤;弹出层有进入/退出过渡(尊重 prefers-reduced-motion)。
 * 值一律用字符串,由调用方做 Number 转换。
 */
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import Icon from './Icon';

export type SelectOption = { value: string; label: string };

export default function Select({
  value, options, onChange, placeholder = '请选择…', disabled,
  searchable = false, ariaLabel, className, style, inline,
}: {
  value: string; options: SelectOption[]; onChange: (v: string) => void;
  placeholder?: string; disabled?: boolean; searchable?: boolean;
  ariaLabel?: string; className?: string; style?: React.CSSProperties; inline?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);   // 弹层是否在 DOM(含退出动画期间)
  const [inCls, setInCls] = useState(false);       // 进入过渡类
  const [active, setActive] = useState(-1);
  const [query, setQuery] = useState('');
  const wrapRef = useRef<HTMLDivElement>(null);
  const trigRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const selected = options.find(o => o.value === value) ?? null;
  const trimmed = query.trim().toLowerCase();
  const filtered = useMemo(
    () => (trimmed ? options.filter(o => o.label.toLowerCase().includes(trimmed)) : options),
    [options, trimmed],
  );

  // 打开 → 挂载后两帧加 .in(进入过渡);关闭 → 摘 .in,~170ms 后卸载(退出过渡)
  useEffect(() => {
    if (open) {
      setMounted(true);
      const raf = requestAnimationFrame(() => requestAnimationFrame(() => setInCls(true)));
      return () => cancelAnimationFrame(raf);
    }
    setInCls(false);
    const t = setTimeout(() => setMounted(false), 170);
    return () => clearTimeout(t);
  }, [open]);

  // 打开即聚焦:可搜索 → 搜索框;普通 → 列表(让键盘直接可用)
  useEffect(() => {
    if (!open) return;
    setActive(Math.max(0, options.findIndex(o => o.value === value)));
    if (searchable) searchRef.current?.focus(); else listRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // 点组件外部关闭
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDoc);
    return () => document.removeEventListener('pointerdown', onDoc);
  }, [open]);

  // 激活项滚入视野
  useEffect(() => {
    if (!open || active < 0) return;
    (listRef.current?.querySelectorAll('li.select-opt')[active] as HTMLElement | undefined)
      ?.scrollIntoView({ block: 'nearest' });
  }, [open, active, filtered.length]);

  const openPop = () => setOpen(true);
  const closePop = () => { setOpen(false); trigRef.current?.focus(); };

  const onTrigKey = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); openPop();
    }
  };

  const move = (e: React.KeyboardEvent, d: number) => {
    e.preventDefault();
    setActive(a => Math.min(filtered.length - 1, Math.max(0, a + d)));
  };

  const onSearchKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); closePop(); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); listRef.current?.focus(); setActive(0); }
  };

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); closePop(); return; }
    if (e.key === 'ArrowDown') move(e, 1);
    else if (e.key === 'ArrowUp') move(e, -1);
    else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
    else if (e.key === 'End') { e.preventDefault(); setActive(filtered.length - 1); }
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const opt = filtered[active];
      if (opt) { onChange(opt.value); closePop(); }
    }
  };

  const commit = (v: string) => { onChange(v); closePop(); };

  return (
    <div ref={wrapRef} className={`select${inline ? ' inline' : ''}${open ? ' open' : ''}${className ? ' ' + className : ''}`} style={style}>
      <button ref={trigRef} type="button" role="combobox" aria-haspopup="listbox"
              aria-expanded={open} aria-controls={listId} aria-label={ariaLabel}
              className={selected ? 'select-trigger' : 'select-trigger placeholder'}
              disabled={disabled} onClick={() => (open ? setOpen(false) : openPop())}
              onKeyDown={onTrigKey}>
        <span className="select-value">{selected ? selected.label : placeholder}</span>
        <span className="select-caret"><Icon name="chevron" size={15} /></span>
      </button>

      {mounted && (
        <div className={`select-pop${inCls ? ' in' : ''}`} role="presentation">
          {searchable && (
            <div className="select-search">
              <Icon name="search" size={15} />
              <input ref={searchRef} type="text" placeholder="输入姓名 / 电话过滤…" value={query}
                     onChange={e => { setQuery(e.target.value); setActive(0); }}
                     onKeyDown={onSearchKey} />
            </div>
          )}
          <ul ref={listRef} id={listId} role="listbox" tabIndex={-1} className="select-list"
              onKeyDown={onListKey}>
            {filtered.length === 0 && <li className="select-empty" aria-disabled="true">无匹配结果</li>}
            {filtered.map((o, i) => (
              <li key={o.value} role="option" aria-selected={o.value === value}
                  className={`select-opt${o.value === value ? ' sel' : ''}${i === active ? ' act' : ''}`}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => commit(o.value)}
                  onMouseDown={e => e.preventDefault()}>
                <span className="select-opt-label">{o.label}</span>
                {o.value === value && <span className="select-opt-check"><Icon name="check" size={14} /></span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
