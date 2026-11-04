// Source: PDF p.1-2
import type { HomeData } from './schema';

export const home: { zh: HomeData; en: HomeData } = {
  zh: {
    hero: {
      title: '家庭医疗管家｜首发产品包',
      englishTitle: 'Family Medical Concierge · Launch Package',
    },
    launchStrategy: {
      label: '首发产品策略',
      text: '第一阶段只推出一个核心家庭会员产品：家庭医疗管家·年度会员。先用现有个人网络和高信任转介绍获得首批用户，验证交付、续费与真实医疗需求；入门型与更高端会员层级暂不对外推出。',
    },
    valueProposition: {
      label: '核心价值主张',
      text: '不是帮您“找医院”，而是在您和家人需要医疗的时候，帮您找到正确的人、正确的医院和正确的解决方案。',
    },
    positioning: {
      label: '产品定位',
      englishLabel: 'Launch positioning',
      title: 'LionCare Family Medical Concierge',
      subtitle: '家庭医疗管家',
      body: '一套面向在新加坡生活、并可能连接中国医疗资源的华人家庭的年度医疗管理服务。核心不是单次问诊或某一项“绿通”，而是建立一个持续、可信赖的家庭医疗入口。',
      priceLabel: '产品',
      price: '家庭医疗管家·年度会员',
    },
    architecture: {
      headline: '1 个年度会员底座 + 4 大解决方案 + N 项标准服务',
      base: '1 个年度会员底座',
      solutions: '4 大解决方案',
      services: 'N 项标准服务',
      headers: ['层级', '产品', '核心作用'],
      rows: [
        {
          layer: '会员底座',
          product: '狮城医管家·家庭医疗管家',
          role: '建立长期医疗关系与家庭健康管理基础',
        },
        {
          layer: '解决方案1',
          product: '医疗极速通道',
          role: '解决看病、检查、住院、手术及陪诊的协调效率',
        },
        {
          layer: '解决方案2',
          product: '重大疾病全案管理',
          role: '解决重大疾病后的信息、专家、决策与治疗协调',
        },
        {
          layer: '解决方案3',
          product: '主动健康与生命质量',
          role: '覆盖体检、预防、疫苗、营养、康复及生育相关需求',
        },
        {
          layer: '解决方案4',
          product: '中新双主场医疗管家',
          role: '连接中国与新加坡两套医疗体系及跨境医疗执行',
        },
      ],
    },
  },
  en: {
    hero: {
      title: 'Family Medical Concierge · Launch Package',
      englishTitle: 'Family Medical Concierge · Launch Package',
    },
    launchStrategy: {
      label: 'Launch product strategy',
      text: 'In phase one we launch a single core family membership product: the annual family medical concierge membership. We first use our existing personal network and high-trust referrals to win the first users, validating delivery, renewal and real medical needs; entry-level and higher-end membership tiers are not offered publicly at this stage.',
    },
    valueProposition: {
      label: 'Core value proposition',
      text: 'It is not about helping you “find a hospital”. When you and your family need medical care, we help you find the right people, the right hospital and the right solution.',
    },
    positioning: {
      label: 'Product positioning',
      englishLabel: 'Launch positioning',
      title: 'LionCare Family Medical Concierge',
      subtitle: 'Family Medical Concierge',
      body: 'An annual medical management service for Chinese families living in Singapore who may also connect with medical resources in China. The core is not a single consultation or any one “fast-track channel”, but a continuous, trusted point of entry to healthcare for the whole family.',
      priceLabel: 'Product',
      price: 'Family Medical Concierge · Annual membership',
    },
    architecture: {
      headline: '1 annual membership base + 4 core solutions + N standard services',
      base: '1 annual membership base',
      solutions: '4 core solutions',
      services: 'N standard services',
      headers: ['Layer', 'Product', 'Core role'],
      rows: [
        {
          layer: 'Membership base',
          product: 'LionCare Family Medical Concierge',
          role: 'Establishes a long-term medical relationship and the foundation of family health management',
        },
        {
          layer: 'Solution 1',
          product: 'Fast access & coordination',
          role: 'Improves coordination efficiency for consultations, tests, hospitalisation, surgery and medical accompaniment',
        },
        {
          layer: 'Solution 2',
          product: 'Major illness case management',
          role: 'Handles information, experts, decisions and treatment coordination after a major illness',
        },
        {
          layer: 'Solution 3',
          product: 'Proactive health & quality of life',
          role: 'Covers check-ups, prevention, vaccination, nutrition, rehabilitation and fertility-related needs',
        },
        {
          layer: 'Solution 4',
          product: 'China–Singapore dual-home care',
          role: 'Connects the Chinese and Singaporean healthcare systems and coordinates cross-border medical execution',
        },
      ],
    },
  },
};

export default home;
