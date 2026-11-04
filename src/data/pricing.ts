// Source: PDF p.8
import type { PricingData } from './schema';

export const pricing: { zh: PricingData; en: PricingData } = {
  zh: {
    title: '服务与咨询',
    englishTitle: 'Services & consultation',
    intro:
      '对外销售时不展示固定的服务清单，而是先识别客户场景，再由四大解决方案承接具体服务。费用依项目而定，欢迎通过「很感兴趣」页面提交需求，我们将与您一对一沟通报价。',
    headers: ['服务层级', '产品', '说明'],
    tiers: [
      {
        tier: '第一层',
        product: '年度会员',
        logic: '购买长期医疗管理关系与会员权益；具体价格依需求而定',
      },
      {
        tier: '第二层',
        product: '标准服务',
        logic: '陪诊、翻译、检查/预约协调、体检、疫苗等，按次或服务范围报价',
      },
      {
        tier: '第三层',
        product: '专业项目',
        logic: '第二诊疗意见、癌症风险管理、辅助生殖等，按项目范围报价',
      },
      {
        tier: '第四层',
        product: '全案管理',
        logic: '重大疾病、跨境复杂医疗等，按项目/周期/阶段报价',
      },
    ],
    principles: {
      label: '重要说明',
      items: [
        '我们不预先公布固定价格，而是根据家庭的具体医疗需求提供个性化报价。',
        '费用涵盖服务协调与管理，外部医生、医院、检查、药品及第三方医疗费用需另计，将在服务前透明说明。',
        '如需报价，请在「很感兴趣」页面提交您的需求，我们将尽快与您联系并给出报价。',
      ],
    },
  },
  en: {
    title: 'Services & consultation',
    englishTitle: 'Services & consultation',
    intro:
      'We do not publish a fixed service list. We first identify your scenario, and the four core solutions carry the specific services. Fees are project-based — submit your needs on our "I’m interested" page and we will discuss pricing one-on-one.',
    headers: ['Tier', 'Product', 'Note'],
    tiers: [
      {
        tier: 'Tier 1',
        product: 'Annual membership',
        logic: 'Buys a long-term medical management relationship and membership benefits; price per needs',
      },
      {
        tier: 'Tier 2',
        product: 'Standard services',
        logic: 'Accompaniment, translation, test / appointment coordination, health checks, vaccination, etc. — quoted per use or scope',
      },
      {
        tier: 'Tier 3',
        product: 'Professional projects',
        logic: 'Second opinions, cancer risk management, assisted reproduction, etc. — quoted per project scope',
      },
      {
        tier: 'Tier 4',
        product: 'Full case management',
        logic: 'Major illness, complex cross-border medical care, etc. — quoted per project / cycle / phase',
      },
    ],
    principles: {
      label: 'Key notes',
      items: [
        'We do not publish fixed prices; we provide a personalised quote based on your family’s specific medical needs.',
        'Fees cover service coordination and management. External doctor, hospital, test, medication and other third-party fees are charged separately and will be explained transparently before service.',
        'To get a quote, please submit your needs on our "I’m interested" page; we will contact you promptly with a proposal.',
      ],
    },
  },
};

export default pricing;
