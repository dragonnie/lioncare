/**
 * 官网「很感兴趣」表单的轻量 toast 弹窗(成功 / 重复手机号)。
 * - 精美卡片:图标 + 文案 + 右上角关闭按钮 + 底部 15s 倒计时进度条
 * - 自动关闭前展示 15s 倒计时(数字逐秒递减 + 进度条收缩)
 * - 倒计时结束前,用户可点右上角 × 手动关闭
 * - 同一时刻仅保留一个 toast,新消息直接替换旧的
 * - 配合 src/styles/inquiry-toast.css(在 inquire 页 frontmatter 引入)
 */

export type InquiryToastKind = 'ok' | 'dup';

const DURATION_MS = 15_000;

const ICONS: Record<InquiryToastKind, string> = {
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
  dup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
};

const CLOSE_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

export interface InquiryToastOptions {
  kind: InquiryToastKind;
  message: string;
  /** 关闭按钮的 aria-label(本地化文案) */
  closeLabel: string;
}

export interface InquiryToastHandle {
  /** 手动关闭 */
  dismiss: () => void;
}

export function showInquiryToast(opts: InquiryToastOptions): InquiryToastHandle {
  // 替换旧 toast(同时只有最新一条)
  document
    .querySelector<HTMLElement>('.inquiry-toast-layer .inquiry-toast')
    ?.remove();

  let layer = document.querySelector<HTMLElement>('.inquiry-toast-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.className = 'inquiry-toast-layer';
    document.body.appendChild(layer);
  }

  const toast = document.createElement('div');
  toast.className = `inquiry-toast inquiry-toast--${opts.kind}`;
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.innerHTML = `
    <span class="inquiry-toast__icon">${ICONS[opts.kind]}</span>
    <div class="inquiry-toast__body">
      <p class="inquiry-toast__msg"></p>
      <span class="inquiry-toast__countdown" aria-hidden="true">
        <span class="inquiry-toast__countdown-num"></span>s
      </span>
    </div>
    <button type="button" class="inquiry-toast__close" aria-label="${opts.closeLabel}">
      ${CLOSE_ICON}
    </button>
    <span class="inquiry-toast__progress"></span>`;

  const msgEl = toast.querySelector<HTMLElement>('.inquiry-toast__msg')!;
  const countEl = toast.querySelector<HTMLElement>('.inquiry-toast__countdown-num')!;
  const progressEl = toast.querySelector<HTMLElement>('.inquiry-toast__progress')!;
  const closeBtn = toast.querySelector<HTMLButtonElement>('.inquiry-toast__close')!;
  msgEl.textContent = opts.message;
  closeBtn.setAttribute('aria-label', opts.closeLabel);

  let remaining = Math.round(DURATION_MS / 1000);
  countEl.textContent = String(remaining);

  let timer = 0;
  let disposed = false;
  let fallback = 0;

  function dispose() {
    if (disposed) return;
    disposed = true;
    window.clearInterval(timer);
    window.clearTimeout(fallback);
    // 冻结剩余进度条,避免与退出动画互相干扰
    progressEl.style.animationPlayState = 'paused';
    toast.classList.add('inquiry-toast--leaving');
    const remove = () => toast.isConnected && toast.remove();
    toast.addEventListener('animationend', remove, { once: true });
    // 动效被禁用(prefers-reduced-motion)时无 animationend,兜底移除
    fallback = window.setTimeout(remove, 220);
  }

  timer = window.setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      countEl.textContent = '0';
      dispose();
    } else {
      countEl.textContent = String(remaining);
    }
  }, 1000);

  closeBtn.addEventListener('click', () => dispose());
  layer.appendChild(toast);

  return { dismiss: dispose };
}
