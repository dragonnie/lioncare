// Source: 《狮城医疗管家用户手册》p.11–p.12
import type { MembershipData } from './schema';

export const membership: { zh: MembershipData; en: MembershipData } = {
  zh: {
    title: '年度会员｜您的一年，这样被照顾',
    englishTitle: 'A full-year relationship',
    intro: '一年之内，一个家庭可以持续使用的核心服务与权益。',
    benefitsLabel: '年度会员包含',
    benefits: [
      {
        title: '家庭医疗档案｜Family Medical Profile',
        description:
          '整理家庭成员的既往病史、手术史、长期用药、过敏史、体检异常与中新两地就医记录，建立长期、可持续更新的家庭医疗信息基础。',
      },
      {
        title: '每年 1 次医生年度家庭健康战略评估',
        description:
          '每年由医生与家庭进行 1 次深度沟通，明确这一年最需要关注的健康重点，并形成体检、筛查、疫苗、慢病与重点风险管理建议。',
      },
      {
        title: '全年医疗需求入口与医疗导航',
        description:
          '会员可随时通过指定入口提交健康或就医需求；由健康管理师负责接收、导航、资料整理、资源协调、预约安排与后续跟进。医疗判断由持牌医生完成。',
      },
      {
        title: '每年 1 次重大医疗决策支持（基础协调与病历资料梳理）',
        description:
          '出现重大健康疑虑或重要治疗决策时，提供病历资料梳理、就医方向建议、专家匹配与会诊协调。外部专家会诊、检查、治疗与医院等第三方费用另计。',
      },
      {
        title: '年度家庭健康报告',
        description:
          '年末形成《家庭健康年度报告》，总结家庭健康状态、已完成事项、医疗服务使用情况、待解决风险与下一年度建议，作为续费与下一年度管理的基础。',
      },
      {
        title: 'LionCare 会员体系内的优先协调与会员权益',
        description:
          '会员享有优先需求受理与医疗协调入口，以及会员体系内的各项权益。优先协调代表优先受理与高效协调，不代表承诺插队或固定时间就诊。',
      },
      {
        title: '7×24 小时健康管理师响应',
        description:
          '中文、英文 7×24 小时医疗需求入口；人工服务按会员服务标准响应。',
      },
    ],
    priceLabel: '年度会员',
    price: 'S$1899',
    priceUnit: '年 / 家庭',
    priceHighlight:
      '您购买的不是几次陪诊或几项折扣，而是一整年的家庭医疗管理关系。',
    inclusionsLabel: '年度会员包含',
    journey: {
      label: '您的一年，这样被照顾',
      englishLabel: 'A full-year relationship',
      headers: ['时间', '您的体验'],
      steps: [
        { time: 'Day 0', experience: '加入会员，确认家庭成员，签约建档启动' },
        { time: 'Day 1–7', experience: '建立家庭医疗基础 —— 完成《家庭医疗档案》' },
        { time: 'Day 7–30', experience: '明确年度健康重点 —— 完成医生年度家庭健康战略评估' },
        {
          time: '第 1–3 月',
          experience: '进入主动健康管理 —— 体检、疫苗、风险筛查、慢病等年度规划落地',
        },
        {
          time: '第 3–6 月',
          experience: '日常使用、按需消费 —— 医疗导航、预约、陪诊、翻译及标准服务',
        },
        {
          time: '第 6–12 月',
          experience: '复杂需求响应 —— 就医管家、重疾管家、跨境管家按需进入',
        },
        {
          time: '年末',
          experience: '回顾一年 —— 形成《家庭健康年度报告》与下一年度建议',
        },
        {
          time: '续约',
          experience: '进入下一年度 —— 更新档案、制定新一年度健康路线图',
        },
      ],
      note: '家庭医疗档案会持续更新，而不是一次建档后就被遗忘，全年贴心管理，守护全家健康。',
    },
  },
  en: {
    title: 'Annual membership | How your year is looked after',
    englishTitle: 'A full-year relationship',
    intro:
      'The core services and entitlements a family can use throughout the year.',
    benefitsLabel: 'Included in the annual membership',
    benefits: [
      {
        title: 'Family Medical Profile',
        description:
          'Organises each family member’s medical and surgical history, long-term medication, allergies, abnormal check-up findings and care records in both China and Singapore, creating a long-term, continuously updated foundation of family medical information.',
      },
      {
        title: '1 annual doctor-led family health strategy assessment',
        description:
          'Once a year, a doctor holds an in-depth session with the family to identify the health priorities for the year ahead, producing recommendations on check-ups, screening, vaccination, chronic conditions and key-risk management.',
      },
      {
        title: 'Year-round request entry and medical navigation',
        description:
          'Members can submit health or care requests at any time through the designated entry point. The health manager handles intake, navigation, document organisation, resource coordination, appointment scheduling and follow-up. Medical judgement is made by licensed doctors.',
      },
      {
        title: '1 major medical decision support per year (basic coordination and record review)',
        description:
          'When a major health concern or an important treatment decision arises, we provide medical record review, guidance on the direction of care, specialist matching and consultation coordination. Third-party fees for external expert consultations, tests, treatment and hospitals are charged separately.',
      },
      {
        title: 'Annual family health report',
        description:
          'At year end, a Family Annual Health Report summarises the family’s health status, what has been completed, how services were used, outstanding risks and recommendations for the next year — the basis for renewal and the following year’s management.',
      },
      {
        title: 'Priority coordination and member benefits within the LionCare membership system',
        description:
          'Members receive priority request intake and a medical coordination entry point, together with the benefits of the membership system. Priority coordination means priority intake and efficient coordination; it is not a promise of queue-jumping or a fixed appointment time.',
      },
      {
        title: '7×24 health manager response',
        description:
          'A Chinese and English 7×24 medical request entry; human service responds according to membership service standards.',
      },
    ],
    priceLabel: 'Annual membership',
    price: 'S$1899',
    priceUnit: 'per year / per family',
    priceHighlight:
      'What you buy is not a few accompaniment visits or a handful of discounts, but a full year of family medical management.',
    inclusionsLabel: 'Included in the annual membership',
    journey: {
      label: 'How your year is looked after',
      englishLabel: 'A full-year relationship',
      headers: ['Timeline', 'Your experience'],
      steps: [
        { time: 'Day 0', experience: 'Join as a member, confirm family members, sign and open the profile' },
        { time: 'Day 1–7', experience: 'Build the medical foundation — complete the Family Medical Profile' },
        {
          time: 'Day 7–30',
          experience: 'Set the year’s health priorities — complete the doctor-led annual family health strategy assessment',
        },
        {
          time: 'Months 1–3',
          experience: 'Enter proactive health management — implement the annual plan for check-ups, vaccination, risk screening and chronic conditions',
        },
        {
          time: 'Months 3–6',
          experience: 'Everyday use, pay as needed — medical navigation, appointments, accompaniment, translation and standard services',
        },
        {
          time: 'Months 6–12',
          experience: 'Complex needs — medical access, major illness and cross-border concierges engage as required',
        },
        {
          time: 'Year end',
          experience: 'Review the year — the Family Annual Health Report and recommendations for the year ahead',
        },
        {
          time: 'Renewal',
          experience: 'Enter the next year — update the profile and set the new year’s health roadmap',
        },
      ],
      note: 'The family medical profile is continuously updated rather than forgotten after it is first created — caring for the whole family throughout the year.',
    },
  },
};

export default membership;
