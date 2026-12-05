// Source: 《狮城医疗管家用户手册》p.9–p.10（管理团队）+ p.8（医生主导等服务原则）
import type { TeamData } from './schema';

export const team: { zh: TeamData; en: TeamData } = {
  zh: {
    title: '管理团队',
    englishTitle: 'Our management',
    intro:
      'LionCare 由临床医学、医院管理与互联网医疗背景的团队共同创立，重要医疗判断和服务体系由资深医疗专业人士参与建立。',
    members: [
      {
        name: '谢风才',
        englishName: 'Dr. Vincent Chia',
        role: '创始人 & 医疗总监',
        englishRole: 'Founder & Medical Director',
        avatar: '/images/team/vincent-chia.jpg',
        quote: '在临床医学实践和医疗保健管理领域拥有超过 25 年的丰富经验。',
        bio: [
          '1995 年毕业于英国医学院，是一名新加坡家庭全科医生。',
          '2007 年至 2024 年间，担任新加坡和中国大中华区的高级管理职位。',
          '2014 年至 2016 年，担任新加坡 IHH 集团旗下新加坡鹰阁医院（Gleneagles Hospital Singapore）首席执行官；2020 年至 2024 年，担任新加坡莱佛士医疗中国大中华区（Raffles Medical China）执行总裁。',
          'Asian Healthcare Solutions Pte Ltd 创始人及董事合伙人，为东南亚及中国大中华区的医疗保健投资方和运营机构提供专业咨询服务。',
          '从 2024 年起，Asian Healthcare Solutions 也为俄罗斯和中亚的肿瘤病人提供医疗咨询，并引荐至中国肿瘤医院和医疗机构接受治疗。',
        ],
        focus: ['家庭全科医学', '医疗保健管理', '医院运营', '跨境医疗咨询'],
      },
      {
        name: '高航',
        englishName: 'Hang Gao',
        role: '创始人 & 执行总监',
        englishRole: 'Founder & CEO',
        avatar: '/images/team/hang-gao.jpg',
        quote: '在高精尖医疗行业和专科信息化医疗投资管理方面拥有多年丰富经验。',
        bio: [
          '中国医疗信息化领域资深投资人，深耕医疗产业二十载，拥有扎实的行业洞察与丰富落地经验。',
          '长期聚焦医疗数字化转型赛道，深度参与各类医疗创新项目投资与孵化。',
          '曾为国内众多三甲医院提供互联网医院整体建设与运营落地服务，熟悉医院信息化建设全流程，打通线上诊疗、健康管理、就医服务等多个业务模块，助力公立医院数字化升级。',
          '与国内大量顶尖临床专家及专业医生集团保持长期紧密合作，搭建高效的医疗资源协作网络，持续推动优质医疗资源整合。',
        ],
        focus: ['医疗信息化', '医院数字化', '医疗投资', '专家网络'],
      },
      {
        name: '张新卉',
        englishName: 'Xinhui Zhang',
        role: '创始人 & 运营总监',
        englishRole: 'Founder & COO',
        avatar: '/images/team/xinhui-zhang.jpg',
        quote: '资深互联网医疗科技专家，丰富的市场营销管理经验。',
        bio: [
          '法学本科，纽约市立大学市场营销专业。',
          '曾就职于太平洋寿险、联想、思科亚太区总部，负责渠道与市场营销。',
          '2021 年加入东南亚最大的网红平台公司 partipost，成为创始合伙人，熟悉互联网及传统渠道打法，熟悉医疗行业痛点。',
          '作为投资人投资了辅助生殖中心、干细胞中心、互联网医疗科技公司。',
        ],
        focus: ['互联网医疗', '渠道与市场', '品牌运营', '投资'],
      },
    ],
    principles: {
      label: '我们如何工作',
      englishLabel: 'How we work',
      items: [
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
    title: 'Our management',
    englishTitle: 'Our management',
    intro:
      'LionCare was founded by a team with backgrounds in clinical medicine, hospital management and digital health. Important medical judgements and the service framework are developed with senior medical professionals.',
    members: [
      {
        name: 'Dr. Vincent Chia',
        englishName: 'Dr. Vincent Chia',
        role: 'Founder & Medical Director',
        englishRole: 'Founder & Medical Director',
        avatar: '/images/team/vincent-chia.jpg',
        quote:
          'More than 25 years of experience in clinical practice and healthcare management.',
        bio: [
          'Graduated from a British medical school in 1995 and is a Singapore family physician.',
          'Held senior management positions in Singapore and Greater China between 2007 and 2024.',
          'Served as Chief Executive Officer of Gleneagles Hospital Singapore (IHH Group) from 2014 to 2016, and as Executive Director of Raffles Medical China in Greater China from 2020 to 2024.',
          'Founder and managing partner of Asian Healthcare Solutions Pte Ltd, providing professional advisory services to healthcare investors and operators in Southeast Asia and Greater China.',
          'Since 2024, Asian Healthcare Solutions has also provided medical advisory and referral services for oncology patients from Russia and Central Asia to cancer hospitals and medical institutions in China.',
        ],
        focus: [
          'Family medicine',
          'Healthcare management',
          'Hospital operations',
          'Cross-border medical advisory',
        ],
      },
      {
        name: 'Hang Gao',
        englishName: 'Hang Gao',
        role: 'Founder & CEO',
        englishRole: 'Founder & CEO',
        avatar: '/images/team/hang-gao.jpg',
        quote:
          'Years of experience in high-end medical services and specialist digital-health investment management.',
        bio: [
          'A senior investor in China’s healthcare IT sector with two decades in the medical industry, combining industry insight with extensive delivery experience.',
          'Long focused on healthcare digital transformation, with deep involvement in investing in and incubating medical innovation projects.',
          'Has provided end-to-end internet hospital construction and operational delivery for numerous tertiary hospitals in China, familiar with the full hospital IT lifecycle and connecting online consultation, health management and medical access services to support the digital upgrade of public hospitals.',
          'Maintains long-term close collaboration with leading clinical specialists and professional physician groups in China, building an efficient medical resource network and continuously integrating high-quality medical resources.',
        ],
        focus: ['Healthcare IT', 'Hospital digitalisation', 'Medical investment', 'Specialist network'],
      },
      {
        name: 'Xinhui Zhang',
        englishName: 'Xinhui Zhang',
        role: 'Founder & COO',
        englishRole: 'Founder & COO',
        avatar: '/images/team/xinhui-zhang.jpg',
        quote:
          'A senior digital-health specialist with extensive marketing and management experience.',
        bio: [
          'Bachelor of Laws, with a marketing degree from the City University of New York.',
          'Previously worked at Pacific Life Insurance, Lenovo and Cisco’s Asia-Pacific headquarters, responsible for channel and marketing.',
          'Joined partipost, Southeast Asia’s largest influencer platform, in 2021 as a founding partner; experienced in internet and traditional channel strategies and familiar with the pain points of the medical industry.',
          'As an investor, has invested in fertility centres, stem cell centres and digital-health technology companies.',
        ],
        focus: ['Digital health', 'Channel and marketing', 'Brand operations', 'Investment'],
      },
    ],
    principles: {
      label: 'How we work',
      englishLabel: 'How we work',
      items: [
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

export default team;
