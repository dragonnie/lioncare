// 询价表单页数据（静态官网渠道线索采集）
// 表单提交至后台专用 API：POST /api/lead（写入 users，source = 官网）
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
    },
  },
};

export default inquiry;
