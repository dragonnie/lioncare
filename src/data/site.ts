// Source: PDF p.1
import type { SiteData } from './schema';

export const site: { zh: SiteData; en: SiteData } = {
  zh: {
    name: 'LIONCARE',
    brandLine: 'Singapore Health Concierge · 狮城医管家',
    productName: '家庭医疗管家',
    packageName: '首发产品包',
    tagline: '家庭医疗管家｜首发产品包',
    slogan: '帮您找到正确的人、正确的医院和正确的解决方案',
    location: '新加坡',
    docLabel: 'LIONCARE · Product Package Draft · 2026',
    stats: [
      {
        number: '会员关系',
        label: '年度服务',
        labelEn: 'Annual service',
      },
      {
        number: '7×24',
        label: '服务入口',
        labelEn: 'Request entry',
      },
      {
        number: '1+4+N',
        label: '产品结构',
        labelEn: 'Product structure',
      },
      {
        number: '新加坡',
        label: '持牌医生团队',
        labelEn: 'Licensed medical team',
      },
    ],
  },
  en: {
    name: 'LIONCARE',
    brandLine: 'Singapore Health Concierge',
    productName: 'Family Medical Concierge',
    packageName: 'Launch Package',
    tagline: 'Family Medical Concierge · Launch Package',
    slogan: 'Find the right people, the right hospital and the right solution',
    location: 'Singapore',
    docLabel: 'LIONCARE · Product Package Draft · 2026',
    stats: [
      {
        number: 'Relationship',
        label: 'Annual service',
        labelEn: 'Annual service',
      },
      {
        number: '7×24',
        label: 'Request entry',
        labelEn: 'Request entry',
      },
      {
        number: '1+4+N',
        label: 'Product structure',
        labelEn: 'Product structure',
      },
      {
        number: 'Singapore',
        label: 'Licensed medical team',
        labelEn: 'Licensed medical team',
      },
    ],
  },
};

export default site;
