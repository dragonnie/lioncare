// Source: 《狮城医疗管家用户手册》p.1–p.2 / p.8 / p.12
import type { HomeData } from './schema';

export const home: { zh: HomeData; en: HomeData } = {
  zh: {
    hero: {
      title: '家庭医疗管家',
      englishTitle: 'Family Medical Concierge',
    },
    valueProposition: {
      label: 'LionCare 的角色',
      text: '一个家庭，一套完整的医疗支持体系：平时有人帮您管理，需要看病时有人帮您导航，遇到重大问题时有人帮您连接正确的医生、医院和医疗资源。',
    },
    roleNote: {
      label: '为什么需要 LionCare',
      text: '在新加坡生活，真正困难的往往不是「没有医院」，而是「不知道下一步怎么办」。成为您家庭长期可信赖的医疗入口，是 LionCare 存在的理由。',
    },
    painPoints: {
      kicker: '为什么需要 LionCare',
      label: '四种真实处境',
      englishLabel: 'Four everyday situations',
      intro: '看病的难点往往不在医院，而在第一步：找谁、去哪、下一步怎么办。',
      items: [
        {
          title: '日常看病',
          question: '孩子发烧、老人慢病、突然不舒服，到底应该找 GP、专科还是医院？',
          answer: '就医管家：看病、检查、住院、手术、陪诊，全程有人跑。',
        },
        {
          title: '重大疾病',
          question: '面对不同医生和治疗方案，如何获得独立、可信的第二意见？',
          answer: '重疾管家：第二意见、专家匹配、MDT、治疗协调，把复杂决策变成清晰路径。',
        },
        {
          title: '家庭健康',
          question: '体检、疫苗、筛查、慢病和家庭健康记录，谁来长期管理？',
          answer: '健康管家：体检、疫苗、癌症筛查、慢病、营养康复，还没生病时也有人管。',
        },
        {
          title: '中新两地',
          question: '在中国的亲人有医疗需求、孩子寒暑假回国需要集中检查治疗，谁来协调？',
          answer: '跨境管家：中新病历、用药、专家与医疗流程衔接，两套医疗体系一套流程走通。',
        },
      ],
    },
    positioning: {
      label: '产品定位',
      englishLabel: 'Product positioning',
      title: 'LionCare Family Medical Concierge',
      subtitle: '家庭医疗管家',
      body: '面向在新加坡生活、并连接中国医疗资源的华人家庭的年度医疗管理服务。您购买的不是几次陪诊或几项折扣，而是一整年的家庭医疗管理关系。',
    },
    architecture: {
      headline: '1 个年度会员 + 4 大服务 + 按需标准服务',
      base: '1 个年度会员',
      solutions: '4 大服务',
      services: '按需标准服务',
      headers: ['层级', '服务', '核心作用'],
      rows: [
        {
          layer: '会员底座',
          product: '家庭医疗管家·年度会员',
          role: '建立家庭医疗档案、年度健康战略评估与全年医疗导航',
        },
        {
          layer: '服务一',
          product: '就医管家',
          role: '看病、检查、住院、手术、陪诊全程协调',
        },
        {
          layer: '服务二',
          product: '重疾管家',
          role: '第二意见、专家匹配、MDT、治疗协调',
        },
        {
          layer: '服务三',
          product: '健康管家',
          role: '体检、疫苗、癌症筛查、慢病、营养康复',
        },
        {
          layer: '服务四',
          product: '跨境管家',
          role: '中新病历、用药、专家与医疗流程衔接',
        },
      ],
    },
    advantages: {
      label: '核心优势',
      englishLabel: 'Core advantages',
      intro: '资源之外，更重要的是有人把两地的医院、专家与流程真正接上。',
      networkLabel: '医疗网络优势',
      network: '中国、新加坡两国顶尖医疗专家资源、与两地头部医院已经建立绿色通道。',
      cultureLabel: '文化理解优势',
      culture: '中新两国医疗背景服务团队，熟悉两国医疗流程。',
      responseLabel: '服务响应优势',
      response: '中文、英文 7×24 小时医疗需求入口；人工服务按会员服务标准响应。',
      reasonsLabel: '为什么选择 LionCare',
      reasons: [
        {
          title: '医生主导，而不是普通医疗中介',
          text: '重要医疗判断和服务体系由资深医疗专业人士参与建立，LionCare 负责管理、导航与协调。',
        },
        {
          title: '真正懂中新两套医疗体系',
          text: '熟悉中国与新加坡的就医路径、医生资源、医院流程、病历与用药衔接。',
        },
        {
          title: '先判断需求，再匹配资源',
          text: '不是简单「卖医院、卖专家」，而是根据家庭实际情况寻找更适合的医疗路径。',
        },
        {
          title: '不是一次服务，而是一年的家庭健康关系',
          text: '从家庭档案、主动健康到重大疾病和跨境医疗，持续管理、持续更新。',
        },
      ],
    },
  },
  en: {
    hero: {
      title: 'Family Medical Concierge',
      englishTitle: 'Family Medical Concierge',
    },
    valueProposition: {
      label: 'The role of LionCare',
      text: 'One family, one complete medical support system: someone manages things in ordinary times, navigates care when it is needed, and connects your family to the right doctors, hospitals and medical resources when something serious happens.',
    },
    roleNote: {
      label: 'Why LionCare',
      text: 'Living in Singapore, the real difficulty is rarely “there is no hospital” — it is “not knowing what the next step should be”. Being your family’s long-term, trusted medical entry point is why LionCare exists.',
    },
    painPoints: {
      kicker: 'Why families need LionCare',
      label: 'Four everyday situations',
      englishLabel: 'Everyday scenarios',
      intro:
        'The hard part is rarely the hospital itself, but the first step: who to see, where to go, and what comes next.',
      items: [
        {
          title: 'Everyday care',
          question:
            'A child with a fever, an elderly parent with a chronic condition, a sudden discomfort — should you see a GP, a specialist or go to hospital?',
          answer:
            'Medical access concierge: outpatient, tests, hospitalisation, surgery and accompaniment — someone runs the process for you.',
        },
        {
          title: 'Major illness',
          question:
            'Facing different doctors and treatment plans, how do you obtain an independent, trustworthy second opinion?',
          answer:
            'Major illness concierge: second opinions, specialist matching, MDT and treatment coordination — turning a complex decision into a clear path.',
        },
        {
          title: 'Family health',
          question:
            'Check-ups, vaccination, screening, chronic conditions and family health records — who manages them over the long term?',
          answer:
            'Proactive health concierge: check-ups, vaccination, cancer screening, chronic conditions, nutrition and rehabilitation — managed even before illness.',
        },
        {
          title: 'China and Singapore',
          question:
            'When relatives in China need care, or your child returns home during school holidays for concentrated tests and treatment, who coordinates it?',
          answer:
            'Cross-border concierge: connecting records, medication, specialists and care processes across two healthcare systems, through one workflow.',
        },
      ],
    },
    positioning: {
      label: 'Product positioning',
      englishLabel: 'Product positioning',
      title: 'LionCare Family Medical Concierge',
      subtitle: 'Family Medical Concierge',
      body: 'An annual medical management service for Chinese families living in Singapore and connected to medical resources in China. What you buy is not a few accompaniment visits or a handful of discounts, but a full year of family medical management.',
    },
    architecture: {
      headline: '1 annual membership + 4 primary services + standard services on demand',
      base: '1 annual membership',
      solutions: '4 primary services',
      services: 'Standard services on demand',
      headers: ['Layer', 'Service', 'Core role'],
      rows: [
        {
          layer: 'Membership base',
          product: 'Family Medical Concierge · annual membership',
          role: 'Builds the family medical profile, the annual health strategy assessment and year-round medical navigation',
        },
        {
          layer: 'Service 1',
          product: 'Medical access concierge',
          role: 'End-to-end coordination for outpatient care, tests, hospitalisation, surgery and accompaniment',
        },
        {
          layer: 'Service 2',
          product: 'Major illness concierge',
          role: 'Second opinions, specialist matching, MDT and treatment coordination',
        },
        {
          layer: 'Service 3',
          product: 'Proactive health concierge',
          role: 'Check-ups, vaccination, cancer screening, chronic conditions, nutrition and rehabilitation',
        },
        {
          layer: 'Service 4',
          product: 'Cross-border concierge',
          role: 'Connecting records, medication, specialists and care processes between China and Singapore',
        },
      ],
    },
    advantages: {
      label: 'Core advantages',
      englishLabel: 'Core advantages',
      intro:
        'Beyond resources, what matters is someone who genuinely connects hospitals, specialists and processes across both places.',
      networkLabel: 'Medical network',
      network:
        'Top-tier medical specialists in China and Singapore, with green-channel arrangements already established with leading hospitals in both places.',
      cultureLabel: 'Cultural understanding',
      culture:
        'A service team with medical backgrounds in both China and Singapore, familiar with both healthcare systems.',
      responseLabel: 'Service response',
      response:
        'Chinese and English 7×24 medical request entry; human service responds according to membership service standards.',
      reasonsLabel: 'Why LionCare',
      reasons: [
        {
          title: 'Doctor-led, not an ordinary medical broker',
          text: 'Important medical judgements and the service framework are developed with senior medical professionals; LionCare manages, navigates and coordinates.',
        },
        {
          title: 'Genuinely fluent in two healthcare systems',
          text: 'Familiar with care pathways, doctor resources, hospital processes, and the hand-off of records and medication between China and Singapore.',
        },
        {
          title: 'Assess the need first, then match resources',
          text: 'Not simply “selling hospitals or specialists”, but finding the medical path that better suits the family’s actual situation.',
        },
        {
          title: 'Not a one-off service, but a year-long family health relationship',
          text: 'From family profile and proactive health to major illness and cross-border care — continuously managed and continuously updated.',
        },
      ],
    },
  },
};

export default home;
