// Source: 无直接来源（PDF 未提供任何联系方式）——电话/邮箱/地址全部为占位，标注 占位 / TODO，服务区域为新加坡
import type { ContactData } from './schema';

export const contact: { zh: ContactData; en: ContactData } = {
  zh: {
    title: '联系我们',
    englishTitle: 'Contact us',
    intro: '狮城医管家位于新加坡。欢迎通过以下方式与我们联系。',
    channels: [
      {
        label: '电话',
        value: '+65-XXX-XXXX（新加坡）',
        isPlaceholder: true,
      },
      {
        label: '邮箱',
        value: 'contact@example.invalid',
        isPlaceholder: true,
      },
      {
        label: '地址',
        value: '新加坡办公地址（待补充）',
        isPlaceholder: true,
      },
      {
        label: '微信',
        value: '微信公众号 / 企业微信号（待提供）',
        isPlaceholder: true,
      },
      {
        label: '服务时间',
        value: '7×24 需求入口（接收时间与响应约定待确认）',
        isPlaceholder: true,
      },
    ],
    isPlaceholder: true,
    disclaimers: [
      '不虚构具体电话、邮箱与地址；所有联系信息均为占位。',
      '服务区域限定为新加坡，暂不提供其他国家/地区线下服务。',
      '本页面内容不构成任何承诺；最终联系方式以官方发布为准。',
    ],
  },
  en: {
    title: 'Contact us',
    englishTitle: 'Contact us',
    intro: 'LionCare (狮城医管家) is based in Singapore. Please reach us through the following channels.',
    channels: [
      {
        label: 'Phone',
        value: '+65-XXX-XXXX (Singapore)',
        isPlaceholder: true,
      },
      {
        label: 'Email',
        value: 'contact@example.invalid',
        isPlaceholder: true,
      },
      {
        label: 'Address',
        value: 'Singapore office address (to be provided)',
        isPlaceholder: true,
      },
      {
        label: 'WeChat',
        value: 'WeChat official / enterprise account (to be provided)',
        isPlaceholder: true,
      },
      {
        label: 'Service hours',
        value: '7×24 request entry (intake hours and response commitment to be confirmed)',
        isPlaceholder: true,
      },
    ],
    isPlaceholder: true,
    disclaimers: [
      'No actual phone number, email address or office address is fabricated here; all contact fields are placeholders.',
      'Service coverage is limited to Singapore; no offline service is offered in other countries or regions at this time.',
      'Content on this page does not constitute any commitment; final contact details are subject to official publication.',
    ],
  },
};

export default contact;
