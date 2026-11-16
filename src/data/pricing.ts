// Source: 《狮城医管家用户手册》p.12–p.13
import type { PricingData } from './schema';

export const pricing: { zh: PricingData; en: PricingData } = {
  zh: {
    title: '会员与费用',
    englishTitle: 'Membership & fees',
    intro:
      '年度会员 S$1899／年／家庭。第三方医疗费用与复杂专业服务按项目另行报价，服务前透明说明、按项目计价。',
    headers: ['服务层级', '产品', '说明'],
    tiers: [
      {
        tier: '第一层',
        product: '年度会员 · 家庭医疗管家',
        logic:
          'S$1899／年／家庭，包含家庭医疗档案、年度家庭健康战略评估、全年医疗导航、每年 1 次重大医疗决策支持、年度家庭健康报告及会员权益',
      },
      {
        tier: '第二层',
        product: '标准服务',
        logic: '陪诊、翻译、检查／预约协调、体检、疫苗等，按次或按服务范围报价',
      },
      {
        tier: '第三层',
        product: '专业项目',
        logic: '第二诊疗意见、癌症风险管理、辅助生殖等，按项目范围报价',
      },
      {
        tier: '第四层',
        product: '全案管理',
        logic: '重大疾病、跨境复杂医疗等，按项目／周期／阶段报价',
      },
    ],
    principles: {
      label: '重要说明',
      items: [
        '年费为 S$1899／年／家庭；会员费不抵扣医疗服务费用，也不属于「储值卡」。',
        '会员费购买的是持续的医疗管理关系、导航入口与优先协调机制，这保证了我们为您协调医疗资源时的中立与专业。',
        '医生问诊、检查、医院、药品、住院、手术等第三方医疗费用，以及外部专家会诊、跨境治疗等复杂专业服务费用，不包含在年费内；我们在服务前透明说明、按项目计价，绝不产生隐性消费。',
        '如需报价，请在「很感兴趣」页面提交您的需求，我们将尽快与您联系。',
      ],
    },
    faq: {
      label: '会员须知与常见问题',
      englishLabel: 'Membership notes & FAQ',
      items: [
        {
          question: '年费里包含哪些服务？',
          answer:
            '年费购买的是一年的家庭医疗管理关系：家庭医疗档案、年度家庭健康战略评估、7×24 小时健康管理师响应、需求入口与医疗导航、每年 1 次重大医疗决策支持、年度家庭健康报告，以及会员体系内的优先协调与各项会员权益。',
        },
        {
          question: '哪些费用需要另行承担？',
          answer:
            '医生问诊、检查、医院、药品、住院、手术等第三方医疗费用，以及外部专家会诊、跨境治疗等复杂专业服务费用，不包含在年费内——我们会在服务前透明说明、按项目计价，绝不产生隐性消费。',
        },
        {
          question: '会员费是不是「储值卡」？',
          answer:
            '不是。会员费不抵扣医疗服务费用，购买的是持续的医疗管理关系、导航入口与优先协调机制——这保证了我们在为您协调医疗资源时的中立与专业。',
        },
        {
          question: '「优先协调」等于保证插队吗？',
          answer:
            '不等于。优先协调代表优先受理与高效协调，具体预约与医疗安排受医生、医院、床位、检查及临床优先级等实际条件影响；我们不承诺插队，但承诺把流程做到最快、最顺。',
        },
        {
          question: '我的家庭健康信息安全吗？',
          answer:
            '安全。我们遵循新加坡卫生部 PDPA（个人数据保护法）个人信息私密保护协议，为您建立的生命全周期健康档案仅用于向您提供医疗管理服务。',
        },
        {
          question: '购买后反悔了怎么办？',
          answer:
            '签约付款后 48 小时内，如申请终止协议且未使用任何服务，我们承诺全额退款，无其他限制条件。',
        },
      ],
    },
  },
  en: {
    title: 'Membership & fees',
    englishTitle: 'Membership & fees',
    intro:
      'Annual membership S$1899 per year per family. Third-party medical fees and complex professional services are quoted separately and transparently before service begins.',
    headers: ['Tier', 'Product', 'Notes'],
    tiers: [
      {
        tier: 'Tier 1',
        product: 'Annual membership · Family Medical Concierge',
        logic:
          'S$1899 per year per family, including the family medical profile, annual family health strategy assessment, year-round medical navigation, one major medical decision support per year, the annual family health report and member benefits',
      },
      {
        tier: 'Tier 2',
        product: 'Standard services',
        logic:
          'Accompaniment, translation, test / appointment coordination, health checks and vaccination — quoted per use or per scope',
      },
      {
        tier: 'Tier 3',
        product: 'Professional projects',
        logic: 'Second opinions, cancer risk management, assisted reproduction — quoted per project scope',
      },
      {
        tier: 'Tier 4',
        product: 'Full case management',
        logic: 'Major illness and complex cross-border care — quoted per project / cycle / stage',
      },
    ],
    principles: {
      label: 'Key notes',
      items: [
        'The annual fee is S$1899 per year per family. Membership fees do not offset medical service fees and are not a stored-value card.',
        'The membership fee buys a continuing medical management relationship, a navigation entry point and a priority coordination mechanism — which safeguards our neutrality and professionalism when coordinating medical resources for you.',
        'Third-party medical fees — doctor consultations, tests, hospitals, medication, hospitalisation and surgery — as well as complex professional services such as external expert consultations and cross-border treatment, are not included in the annual fee. We explain them transparently before service and price them per project, with no hidden charges.',
        'For a quote, please submit your request on the “I’m interested” page and we will contact you promptly.',
      ],
    },
    faq: {
      label: 'Membership notes & FAQ',
      englishLabel: 'Membership notes & FAQ',
      items: [
        {
          question: 'What does the annual fee include?',
          answer:
            'The annual fee buys a one-year family medical management relationship: the family medical profile, the annual family health strategy assessment, 7×24 health manager response, the request entry and medical navigation, one major medical decision support per year, the annual family health report, and priority coordination and member benefits within the membership system.',
        },
        {
          question: 'Which costs are charged separately?',
          answer:
            'Third-party medical fees — doctor consultations, tests, hospitals, medication, hospitalisation and surgery — and complex professional services such as external expert consultations and cross-border treatment are not included. We explain them transparently before service and price them per project, with no hidden charges.',
        },
        {
          question: 'Is the membership fee a stored-value card?',
          answer:
            'No. Membership fees do not offset medical service fees. What you buy is a continuing medical management relationship, a navigation entry point and a priority coordination mechanism — which safeguards our neutrality and professionalism when coordinating care for you.',
        },
        {
          question: 'Does “priority coordination” guarantee queue-jumping?',
          answer:
            'No. Priority coordination means priority intake and efficient coordination. Specific appointments and medical arrangements depend on actual conditions such as doctors, hospitals, beds, test availability and clinical priority. We do not promise queue-jumping, but we do promise to make the process as fast and smooth as possible.',
        },
        {
          question: 'Is my family’s health information secure?',
          answer:
            'Yes. We follow the Singapore Ministry of Health’s PDPA (Personal Data Protection Act) confidentiality framework; the lifelong health profile we build for you is used only to provide medical management services to you.',
        },
        {
          question: 'What if I change my mind after purchase?',
          answer:
            'Within 48 hours of signing and payment, if you request termination of the agreement and have not used any service, we promise a full refund with no other conditions.',
        },
      ],
    },
  },
};

export default pricing;
