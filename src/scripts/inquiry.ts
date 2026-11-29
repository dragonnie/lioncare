import type { InquiryFormData } from '../data/schema';
import { showInquiryToast } from './toast';

/**
 * 官网「感兴趣」表单:POST /app/api/lead(业务系统统一挂在 /app 前缀下,公开无鉴权,渠道固定「官网」)。
 * 核验口径与后台业务员「用户登记」一致:称谓/手机号必填、手机号格式、手机号防重;
 * 前端拦截(友好提示 + 聚焦字段)与后台核验双保险。
 * 提示形式:校验错误 → 当页内联提示(聚焦对应输入框);
 * 成功 / 重复手机号 → 精美 toast 弹窗(15s 倒计时自动关闭,期间可手动关闭)。
 * 在页面内以 module 方式引入:Astro 会将其打包并转译为 JS(避免内联 TS 语法直达浏览器)。
 *
 * 支持两种表单:原「感兴趣」表单(#inquiry-form / #inquiry-msg)与
 * 会员与费用页尾部的内联登记表单(#inquiry-form-inline / #inquiry-form-inline__msg,无邮箱字段)。
 */

const PHONE_RE = /^[+\d][\d\s-]{5,20}$/; // 与后台 /app/api/lead 校验保持一致
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function initInquiryForm(f: InquiryFormData, locale: 'zh' | 'en'): void {
  const inline = document.getElementById('inquiry-form-inline') as HTMLFormElement | null;
  const form = (document.getElementById('inquiry-form') as HTMLFormElement | null) ?? inline;
  if (!form) return;

  const msgEl = (inline && form === inline
    ? document.getElementById('inquiry-form-inline__msg')
    : document.getElementById('inquiry-msg')) as HTMLElement | null;
  if (!msgEl) return;
  const msg: HTMLElement = msgEl;

  /** 基础类名随表单形态切换,避免覆盖内联表单样式 */
  const baseClass = form === inline ? 'inquiry-form-inline__msg' : 'inquiry-form__msg';
  const errClass = `${baseClass} ${baseClass}--err`;

  /** 校验错误:当页内联提示 */
  function showErr(text: string): void {
    msg.textContent = text;
    msg.className = errClass;
    msg.hidden = false;
  }

  /** 成功 / 重复:toast 弹窗(15s 倒计时,可手动关闭) */
  function notify(kind: 'ok' | 'dup', text: string): void {
    showInquiryToast({ kind, message: text, closeLabel: f.toastClose });
  }

  function clearInlineMsg(): void {
    msg.hidden = true;
    msg.textContent = '';
    msg.className = baseClass;
  }

  function formatTime(iso: string): string {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-SG', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(d);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]') as HTMLButtonElement | null;
    const original = btn?.textContent ?? '';

    const nameField = form.elements.namedItem('name') as HTMLInputElement | null;
    const phoneField = form.elements.namedItem('phone') as HTMLInputElement | null;
    const emailField = form.elements.namedItem('email') as HTMLInputElement | null;

    // 前端拦截:称谓/手机号必填,手机号/邮箱格式(规则与后台一致,友好提示并聚焦对应输入框)
    const name = (nameField?.value ?? '').trim();
    const phone = (phoneField?.value ?? '').trim();
    const email = (emailField?.value ?? '').trim();
    if (!name) {
      showErr(f.requiredName);
      nameField?.focus();
      return;
    }
    if (!phone) {
      showErr(f.requiredPhone);
      phoneField?.focus();
      return;
    }
    if (!PHONE_RE.test(phone)) {
      showErr(f.invalidPhone);
      phoneField?.focus();
      return;
    }
    if (email && !EMAIL_RE.test(email)) {
      showErr(f.invalidEmail);
      emailField?.focus();
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.textContent = f.submitting;
    }
    clearInlineMsg();
    const data: Record<string, string> = { name, phone };
    if (email) data.email = email;
    try {
      const res = await fetch('/app/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const body = await res.json().catch(() => null);
      if (res.status === 409) {
        // 手机号防重:toast 展示之前已提交的时间,提示耐心等待专员联系
        const time = body?.submittedAt ? formatTime(String(body.submittedAt)) : '';
        notify('dup', time ? f.duplicate.replace('{time}', time) : f.duplicateFallback);
        return;
      }
      if (res.status === 429) {
        // 服务端限流(同一网络 10 分钟 5 次):给出本地化提示,而非笼统的「提交失败」
        showErr(f.rateLimited);
        return;
      }
      if (!res.ok) throw new Error(body?.error || `HTTP ${res.status}`);
      notify('ok', f.success);
      form.reset();
    } catch {
      showErr(f.error);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = original;
      }
    }
  });
}
