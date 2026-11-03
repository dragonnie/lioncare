// Source: PDF p.3（五项核心权益）+ p.2（首发只做一档的理由）
import type { MembershipData } from './schema';

export const membership: { zh: MembershipData; en: MembershipData } = {
  zh: {
    title: 'S$1,899 年度会员｜五项核心权益',
    englishTitle: 'What the family receives every year',
    intro: '会员购买的是一年的家庭医疗管理关系，而不是若干张优惠券或几次孤立服务。',
    benefitsLabel: '五项核心权益',
    benefits: [
      {
        title: '家庭医疗档案｜Family Medical Profile',
        description:
          '为家庭成员建立长期医疗信息基础，整理既往病史、手术史、长期用药、过敏史、体检异常、重点风险及中新两地就医记录。后续所有医疗协调围绕统一档案展开。',
      },
      {
        title: '年度家庭健康战略评估',
        description:
          '每年由医生进行1次1V1深度沟通，重点判断“这一年这个家庭最需要关注什么”，并形成《家庭年度健康路线图》，明确体检、筛查、疫苗、慢病及重点风险管理建议。',
      },
      {
        title: '7×24 需求入口 + 家庭医疗导航',
        description:
          '会员可随时通过指定入口提交健康或就医需求。健康管家负责问题接收、初步导航、资料整理、资源协调、预约安排和后续跟进。医疗判断仍由持牌医生完成；紧急情况按新加坡正规急救/A&E 流程处理。',
      },
      {
        title: '每年1次重大医疗决策支持',
        description:
          '在出现重大健康疑虑或重要治疗决策时，提供病历资料梳理、就医方向建议、专家匹配与会诊协调。外部专家咨询、检查、治疗和医院等第三方费用另计。',
      },
      {
        title: '年度家庭健康报告',
        description:
          '年末形成《家庭健康年度报告》，总结家庭健康状态、已完成事项、医疗服务使用情况、待解决风险及下一年度建议，作为会员续费和下一年度管理的基础。',
      },
    ],
    price: 'S$1,899 / 年 / 家庭',
    singleTier: {
      label: '首发阶段为什么只做这一档？',
      reasons: [
        {
          title: '产品价值足够明确',
          detail: '家庭档案、年度健康规划、医疗导航、重大决策支持和年度报告，用户能理解“为什么付年费”。',
        },
        {
          title: '客单价能支撑真实人工服务',
          detail: '不需要一开始依赖大规模用户才能交付。',
        },
        {
          title: '与谢医生及核心团队网络高度匹配',
          detail: '最容易获得首批信任型用户并形成转介绍。',
        },
        {
          title: '先跑通再决定分层',
          detail: '有利于先跑通服务SOP、用户需求结构和续费逻辑，再决定未来是否增加更轻量或更高端层级。',
        },
      ],
    },
  },
  en: {
    title: 'S$1,899 annual membership | Five core benefits',
    englishTitle: 'What the family receives every year',
    intro:
      'What a member buys is a one-year family medical management relationship, not a set of vouchers or a few isolated services.',
    benefitsLabel: 'Five core benefits',
    benefits: [
      {
        title: 'Family Medical Profile',
        description:
          'Establishes a long-term medical information foundation for family members, organising medical and surgical history, long-term medication, allergies, abnormal check-up findings, key risks, and care records in both China and Singapore. All subsequent medical coordination is built around this single profile.',
      },
      {
        title: 'Annual family health strategy assessment',
        description:
          'Once a year, a doctor holds an in-depth one-to-one session focused on what this family most needs to attend to in the year ahead, and produces a Family Annual Health Roadmap setting out recommendations on check-ups, screening, vaccination, chronic conditions and key-risk management.',
      },
      {
        title: '7×24 request entry + family medical navigation',
        description:
          'Members can submit health or care requests at any time through a designated entry point. The health concierge handles intake, initial navigation, document organisation, resource coordination, appointment scheduling and follow-up. Medical judgement remains with licensed doctors; emergencies are handled through Singapore’s standard emergency / A&E procedures.',
      },
      {
        title: 'One major medical decision support per year',
        description:
          'When a major health concern or an important treatment decision arises, we provide organisation of medical records, guidance on the direction of care, expert matching and consultation coordination. Third-party fees for external expert consultations, tests, treatment and hospitals are charged separately.',
      },
      {
        title: 'Annual family health report',
        description:
          'At year end, a Family Annual Health Report summarises the family’s health status, what has been completed, how medical services were used, outstanding risks and recommendations for the next year, forming the basis for renewal and the following year’s management.',
      },
    ],
    price: 'S$1,899 / year / household',
    singleTier: {
      label: 'Why only one tier at launch?',
      reasons: [
        {
          title: 'The product value is clear enough',
          detail:
            'Family profile, annual health planning, medical navigation, major decision support and an annual report — users understand “why pay an annual fee”.',
        },
        {
          title: 'The price point sustains real human service',
          detail: 'Delivery does not depend on a large user base from day one.',
        },
        {
          title: 'Strong fit with Dr. Xie and the core team’s network',
          detail: 'The easiest route to the first trust-based users and to referrals.',
        },
        {
          title: 'Prove the model before adding tiers',
          detail:
            'Validate service SOPs, the structure of user needs and the renewal logic first, then decide whether to add lighter or higher-end tiers.',
        },
      ],
    },
  },
};

export default membership;
