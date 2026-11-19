// 询价表单页数据（静态官网渠道线索采集）
// 表单提交至后台专用 API：POST /app/api/lead（写入 users，source = 官网）
import type { InquiryData } from './schema';

export const inquiry: { zh: InquiryData; en: InquiryData } = {
  zh: {
    title: '很感兴趣',
    englishTitle: "I'm interested",
    intro:
      '对我们的家庭医疗管家服务很感兴趣？留下您的称呼、手机号（以及选填邮箱），我们会尽快与您一对一沟通需求并给出方案。',
    form: {
      nameLabel: '称谓',
      namePlaceholder: '如：王先生 / Ms. Li',
      phoneLabel: '手机号',
      phonePlaceholder: '手机号（必填）',
      emailLabel: '邮箱（选填）',
      emailPlaceholder: 'you@example.com',
      submit: '提交需求',
      submitting: '提交中…',
      success: '提交成功！我们会尽快与您联系。',
      error: '提交失败，请稍后再试或直接联系我们。',
      requiredName: '请填写称谓',
      requiredPhone: '请填写手机号',
      invalidPhone: '手机号格式不正确，请检查后重试（可含 +、空格、-，5-20 位数字）',
      invalidEmail: '邮箱格式不正确，请检查后重试',
      // {time} 由前端替换为服务端返回的首次提交时间（submittedAt）
      duplicate:
        '该手机号已于 {time} 提交过需求，专员会尽快与您一对一联系，请耐心等待。',
      duplicateFallback: '该手机号已提交过需求，专员会尽快与您联系，请耐心等待。',
      rateLimited: '提交过于频繁，请稍后再试；如有紧急需求，请直接联系我们。',
      toastClose: '关闭',
    },
  },
  en: {
    title: "I'm interested",
    englishTitle: "I'm interested",
    intro:
      "Interested in our family medical concierge services? Leave your name, phone number (and optional email), and we'll follow up one-on-one with a tailored proposal.",
    form: {
      nameLabel: 'Name',
      namePlaceholder: 'e.g. Mr. Wang / Ms. Li',
      phoneLabel: 'Phone number',
      phonePlaceholder: 'Phone number (required)',
      emailLabel: 'Email (optional)',
      emailPlaceholder: 'you@example.com',
      submit: 'Submit',
      submitting: 'Submitting…',
      success: 'Submitted! We will be in touch shortly.',
      error: 'Submission failed. Please try again or contact us directly.',
      requiredName: 'Please enter your name',
      requiredPhone: 'Please enter your phone number',
      invalidPhone:
        'Phone number format is incorrect — please check and retry (5–20 digits; +, spaces and hyphens allowed)',
      invalidEmail: 'Email address format is incorrect — please check and retry',
      // {time} is replaced by the client with the server-returned first submission time (submittedAt)
      duplicate:
        'This phone number was already submitted on {time}. A specialist will contact you one-on-one shortly — please wait patiently.',
      duplicateFallback:
        'This phone number has already been submitted. A specialist will contact you shortly — please wait patiently.',
      rateLimited:
        'Too many submissions from this network. Please try again in a few minutes, or contact us directly if it is urgent.',
      toastClose: 'Close',
    },
  },
};

export default inquiry;
