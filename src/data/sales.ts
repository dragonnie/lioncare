// Source: PDF p.10
import type { SalesData } from './schema';

export const sales: { zh: SalesData; en: SalesData } = {
  zh: {
    title: '销售表达与首批用户策略',
    englishTitle: 'How to sell the launch package',
    intro: '首发阶段不需要解释复杂的会员梯度，只需要把一个产品讲透。',
    scenarioHeaders: ['客户场景', '销售切入'],
    scenarios: [
      { scenario: '平时不知道怎么管理全家的健康', approach: '狮城医管家：建立家庭档案 + 年度健康路线图' },
      { scenario: '突然生病，不知道去哪里、找谁', approach: '7×24 需求入口 + 医疗导航 + 医疗极速通道' },
      { scenario: '遇到重大疾病，不知道怎么做决定', approach: '重大疾病全案管理 + 第二诊疗意见支持' },
      { scenario: '家庭同时在中国和新加坡生活/就医', approach: '中新双主场医疗管家' },
    ],
    targetLabel: '首批目标用户',
    targets: [
      '在新加坡长期生活的中国新移民家庭，尤其有孩子、父母或慢病管理需求的家庭。',
      '时间价值高、希望使用私立医疗或需要更高效医疗导航的专业人士、企业主和管理层家庭。',
      '中新两地往返频繁、已有跨境病历或希望同时使用两地医疗资源的家庭。',
      '谢医生、创始团队和投资人网络中已有信任基础的家庭，以个人介绍和会员转介绍作为第一阶段主要获客方式。',
    ],
    scriptLabel: '统一销售话术',
    script:
      '狮城医管家不是卖几次陪诊或几个医院资源，而是成为您家庭一年里的医疗入口：平时帮您管理和规划，需要看病时帮您导航和协调，遇到重大问题时再连接合适的医生、医院和中新两地医疗资源。',
  },
  en: {
    title: 'Sales expression and first-user strategy',
    englishTitle: 'How to sell the launch package',
    intro: 'At launch there is no need to explain a complex membership ladder — only to explain one product thoroughly.',
    scenarioHeaders: ['Client scenario', 'Sales entry point'],
    scenarios: [
      {
        scenario: 'Normally unsure how to manage the whole family’s health',
        approach: 'LionCare Family Medical Concierge: build the family profile + annual health roadmap',
      },
      {
        scenario: 'Suddenly ill and unsure where to go or whom to ask',
        approach: '7×24 request entry + medical navigation + fast access & coordination',
      },
      {
        scenario: 'Facing a major illness and unsure how to decide',
        approach: 'Major illness case management + second-opinion support',
      },
      {
        scenario: 'Family living / receiving care in both China and Singapore',
        approach: 'China–Singapore dual-home care',
      },
    ],
    targetLabel: 'First target users',
    targets: [
      'Chinese immigrant families living long-term in Singapore, especially those with children, elderly parents or chronic-disease management needs.',
      'Professionals, business owners and executive families who value their time and prefer private healthcare or more efficient medical navigation.',
      'Families travelling frequently between China and Singapore that already have cross-border medical records or wish to use medical resources in both places.',
      'Families with an existing basis of trust in Dr. Xie’s, the founding team’s and investors’ networks, using personal introductions and member referrals as the primary acquisition channel in phase one.',
    ],
    scriptLabel: 'Unified sales script',
    script:
      'LionCare is not selling a few accompaniment visits or a handful of hospital resources. It becomes your family’s medical entry point for the year: managing and planning with you in ordinary times, navigating and coordinating when you need care, and connecting the right doctors, hospitals and medical resources across China and Singapore when a serious issue arises.',
  },
};

export default sales;
