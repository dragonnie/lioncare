import type { InquiryFormData } from '../data/schema';

/**
 * 官网「很感兴趣」表单:POST /api/lead(与 /app/ 后台同一服务,公开无鉴权,渠道固定「官网」)。
 * 核验口径与后台业务员「用户登记」一致:称谓/手机号必填、手机号格式、手机号防重;
 * 前端拦截(友好提示 + 聚焦字段)与后台核验双保险;重复手机号时展示首次提交时间,提示耐心等待。
 * 在页面内以 module 方式引入:Astro 会将其打包并转译为 JS(避免内联 TS 语法直达浏览器)。
 */

const PHONE_RE = /^[+\d][\d\s-]{5,20}$/; // 与后台 /api/lead 校验保持一致
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function initInquiryForm(f: InquiryFormData, locale: 'zh' | 'en'): void {
  const form = document.getElementById('inquiry-form') as HTMLFormElement;
  const msg = document.getElementById('inquiry-msg') as HTMLElement;
  if (!form || !msg) return;

  function showMsg(text: string, kind: 'ok' | 'err' | 'dup'): void {
    msg.textContent = text;
    msg.className = `inquiry-form__msg inquiry-form__msg--${kind}`;
    msg.hidden = false;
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
    const btn = form.querySelector('button[type="submit"]') as HTMLButtonElement;
    const original = btn.textContent;

    // 前端拦截:称谓/手机号必填,手机号/邮箱格式(规则与后台一致,友好提示并聚焦对应输入框)
    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    const email = form.email.value.trim();
    if (!name) {
      showMsg(f.requiredName, 'err');
      (form.name as HTMLInputElement).focus();
      return;
    }
    if (!phone) {
      showMsg(f.requiredPhone, 'err');
      (form.phone as HTMLInputElement).focus();
      return;
    }
    if (!PHONE_RE.test(phone)) {
      showMsg(f.invalidPhone, 'err');
      (form.phone as HTMLInputElement).focus();
      return;
    }
    if (email && !EMAIL_RE.test(email)) {
      showMsg(f.invalidEmail, 'err');
      (form.email as HTMLInputElement).focus();
      return;
    }

    btn.disabled = true;
    btn.textContent = f.submitting;
    msg.hidden = true;
    msg.className = 'inquiry-form__msg';
    const data: Record<string, string> = { name, phone };
    if (email) data.email = email;
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const body = await res.json().catch(() => null);
      if (res.status === 409) {
        // 手机号防重:展示之前已提交的时间,提示耐心等待专员联系
        const time = body?.submittedAt ? formatTime(String(body.submittedAt)) : '';
        showMsg(time ? f.duplicate.replace('{time}', time) : f.duplicateFallback, 'dup');
        return;
      }
      if (!res.ok) throw new Error(body?.error || `HTTP ${res.status}`);
      showMsg(f.success, 'ok');
      form.reset();
    } catch {
      showMsg(f.error, 'err');
    } finally {
      btn.disabled = false;
      btn.textContent = original;
    }
  });
}
