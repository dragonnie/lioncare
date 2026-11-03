// Source: PDF p.8
import type { PricingData } from './schema';

export const pricing: { zh: PricingData; en: PricingData } = {
  zh: {
    title: 'N 项服务SKU 与收费结构',
    englishTitle: 'Membership relationship + paid services',
    intro:
      '对外销售时不展示“24 项服务清单”，而是先识别客户场景，再由四大解决方案承接具体服务。',
    headers: ['收费层级', '产品', '收费逻辑'],
    tiers: [
      {
        tier: '第一层',
        product: '年度会员',
        logic: 'S$1,899 / 年 / 家庭；购买长期医疗管理关系与会员权益',
      },
      {
        tier: '第二层',
        product: '标准服务',
        logic: '按次收费：陪诊、翻译、检查/预约协调、体检、疫苗等',
      },
      {
        tier: '第三层',
        product: '专业项目',
        logic: '按项目收费：第二诊疗意见、癌症风险管理、辅助生殖等',
      },
      {
        tier: '第四层',
        product: '全案管理',
        logic: '按项目/周期/阶段收费：重大疾病、跨境复杂医疗等',
      },
    ],
    principles: {
      label: '重要收费原则',
      items: [
        '会员费不设计成可抵扣医疗服务的储值额度，避免产品退化为折扣卡。',
        '会员费购买的是持续关系、医疗管理能力、导航入口和优先协调机制。',
        '外部医生、医院、检查、药品、治疗及其他第三方费用不包含在年费内，需在服务前透明说明。',
        '不同项目应逐步建立标准报价、会员价和复杂案例报价机制。',
      ],
    },
  },
  en: {
    title: 'N service SKUs and the fee structure',
    englishTitle: 'Membership relationship + paid services',
    intro:
      'In external sales we do not present a “24-service list”. We first identify the client’s scenario, and the four core solutions then carry the specific services.',
    headers: ['Fee tier', 'Product', 'Fee logic'],
    tiers: [
      {
        tier: 'Tier 1',
        product: 'Annual membership',
        logic: 'S$1,899 / year / household; buys a long-term medical management relationship and membership benefits',
      },
      {
        tier: 'Tier 2',
        product: 'Standard services',
        logic: 'Charged per use: accompaniment, translation, test / appointment coordination, health checks, vaccination, etc.',
      },
      {
        tier: 'Tier 3',
        product: 'Professional projects',
        logic: 'Charged per project: second opinions, cancer risk management, assisted reproduction, etc.',
      },
      {
        tier: 'Tier 4',
        product: 'Full case management',
        logic: 'Charged per project / cycle / phase: major illness, complex cross-border medical care, etc.',
      },
    ],
    principles: {
      label: 'Key fee principles',
      items: [
        'The membership fee is not designed as a stored-value balance that offsets medical services — it must not degenerate into a discount card.',
        'The membership fee buys a continuing relationship, medical management capability, a navigation entry point and a priority coordination mechanism.',
        'External doctor, hospital, test, medication, treatment and other third-party fees are not included in the annual fee and must be explained transparently before service.',
        'Different projects should gradually establish standard pricing, member pricing and complex-case quoting mechanisms.',
      ],
    },
  },
};

export default pricing;
