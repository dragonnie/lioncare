// Source: 《狮城医疗管家用户手册》p.1 / p.8 / p.12 / p.14
import type { SiteData } from './schema';

export const site: { zh: SiteData; en: SiteData } = {
  zh: {
    name: 'LIONCARE',
    brandLine: 'Singapore Health Concierge · 狮城医疗管家',
    productName: '家庭医疗管家',
    packageName: 'LionCare Family Medical Concierge',
    tagline: '家庭医疗管家｜中国新加坡双主场',
    slogan: '中国新加坡双主场，家庭长期、可信赖的医疗入口与医疗管理伙伴。',
    closing: '看病这件事，交给熟悉两地医疗体系的人来安排。',
    location: '新加坡',
    docLabel: 'LIONCARE · 狮城医疗管家用户手册 · 2026',
    legalName: 'BRIGHTON WELLNESS TECHNOLOGIES PTE. LTD.',
    stats: [
      {
        number: '4 大',
        label: '核心医疗服务',
        labelEn: 'Core medical services',
      },
      {
        number: '7×24',
        label: '中英文医疗需求入口',
        labelEn: 'Chinese & English request entry',
      },
      {
        number: '35 家',
        label: '中新两地深度合作医疗机构',
        labelEn: 'Partner institutions in China & Singapore',
      },
      {
        number: '22 位',
        label: '中国会诊专家',
        labelEn: 'China consulting specialists',
      },
      {
        number: '百位',
        label: '绿通专家',
        labelEn: 'Green-channel experts',
      },
    ],
  },
  en: {
    name: 'LIONCARE',
    brandLine: 'Singapore Health Concierge',
    productName: 'Family Medical Concierge',
    packageName: 'LionCare Family Medical Concierge',
    tagline: 'Family Medical Concierge · Singapore and China',
    slogan:
      'At home in Singapore and China — a long-term, trusted medical entry point and care management partner for the family.',
    closing: 'Let someone who knows both healthcare systems handle the arrangements.',
    location: 'Singapore',
    docLabel: 'LIONCARE · Family Medical Concierge User Manual · 2026',
    legalName: 'BRIGHTON WELLNESS TECHNOLOGIES PTE. LTD.',
    stats: [
      {
        number: '4',
        label: 'Core medical services',
        labelEn: 'Core medical services',
      },
      {
        number: '7×24',
        label: 'Chinese & English request entry',
        labelEn: 'Chinese & English request entry',
      },
      {
        number: '35',
        label: 'Partner institutions in China & Singapore',
        labelEn: 'Partner institutions in China & Singapore',
      },
      {
        number: '22',
        label: 'China consulting specialists',
        labelEn: 'China consulting specialists',
      },
      {
        number: '100+',
        label: 'Green-channel experts',
        labelEn: 'Green-channel experts',
      },
    ],
  },
};

export default site;
