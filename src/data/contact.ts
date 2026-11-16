// Source: 《狮城医管家用户手册》p.14（封底联系信息）+ p.13（PDPA / 优先协调口径）
import type { ContactData } from './schema';

export const contact: { zh: ContactData; en: ContactData } = {
  zh: {
    title: '联系我们',
    englishTitle: 'Contact us',
    intro:
      'LionCare 由 BRIGHTON WELLNESS TECHNOLOGIES PTE. LTD. 在新加坡运营。欢迎通过以下方式与我们联系。',
    channels: [
      {
        label: '电话',
        title: '专属医学顾问',
        value: '+65 8097 7064',
        href: 'tel:+6580977064',
        icon: '☎',
        note: '中文、英文接听',
      },
      {
        label: '服务时间',
        title: '7×24 医疗需求入口',
        value: '中文、英文 7×24 小时医疗需求入口',
        icon: '◷',
        note: '人工服务按会员服务标准响应',
      },
      {
        label: '办公地址',
        title: '新加坡办公室',
        value: '808 French Road, #05-155, Kitchener Complex, Singapore 200808',
        icon: '◎',
      },
      {
        label: '运营主体',
        title: '运营主体',
        value: 'BRIGHTON WELLNESS TECHNOLOGIES PTE. LTD.',
        icon: '§',
      },
      {
        label: '需求提交',
        title: '在线提交需求',
        value: '在「很感兴趣」页面留下称呼与手机号，我们会尽快与您一对一沟通',
        href: '/zh/inquire/',
        icon: '✎',
      },
    ],
    legalName: 'BRIGHTON WELLNESS TECHNOLOGIES PTE. LTD.',
    addressLines: ['808 French Road, #05-155', 'Kitchener Complex', 'Singapore 200808'],
    disclaimers: [
      '优先协调代表优先受理与高效协调，不承诺插队、固定时间就诊或保证医院资源；具体安排受医生、医院、床位、检查及临床优先级等实际条件影响。',
      '医生问诊、检查、医院、药品、住院、手术等第三方医疗费用，以及外部专家会诊、跨境治疗等复杂专业服务费用，由客户另行承担。',
      '所有医疗诊断和治疗意见均由相应持牌医生或医疗机构提供；LionCare 提供的是专业的管理与协调服务。',
      '家庭健康信息遵循新加坡卫生部 PDPA（个人数据保护法）个人信息保护要求，仅用于向您提供医疗管理服务。',
      '本页面内容不构成医疗建议；如有紧急情况，请立即联系当地急救服务或前往最近的医院急诊。',
    ],
  },
  en: {
    title: 'Contact us',
    englishTitle: 'Contact us',
    intro:
      'LionCare is operated in Singapore by BRIGHTON WELLNESS TECHNOLOGIES PTE. LTD. Please reach us through the following channels.',
    channels: [
      {
        label: 'Phone',
        title: 'Dedicated medical adviser',
        value: '+65 8097 7064',
        href: 'tel:+6580977064',
        icon: '☎',
        note: 'Answered in Chinese and English',
      },
      {
        label: 'Service hours',
        title: '7×24 medical request entry',
        value: 'Chinese and English 7×24 medical request entry',
        icon: '◷',
        note: 'Human service responds according to membership service standards',
      },
      {
        label: 'Office',
        title: 'Singapore office',
        value: '808 French Road, #05-155, Kitchener Complex, Singapore 200808',
        icon: '◎',
      },
      {
        label: 'Operating entity',
        title: 'Operating entity',
        value: 'BRIGHTON WELLNESS TECHNOLOGIES PTE. LTD.',
        icon: '§',
      },
      {
        label: 'Request',
        title: 'Submit a request online',
        value: 'Leave your name and phone number on the “I’m interested” page and we will contact you one-on-one',
        href: '/en/inquire/',
        icon: '✎',
      },
    ],
    legalName: 'BRIGHTON WELLNESS TECHNOLOGIES PTE. LTD.',
    addressLines: ['808 French Road, #05-155', 'Kitchener Complex', 'Singapore 200808'],
    disclaimers: [
      'Priority coordination means priority intake and efficient coordination. It does not promise queue-jumping, a fixed appointment time or guaranteed hospital resources; specific arrangements depend on actual conditions such as doctors, hospitals, beds, test availability and clinical priority.',
      'Third-party medical fees — doctor consultations, tests, hospitals, medication, hospitalisation and surgery — and complex professional services such as external expert consultations and cross-border treatment are borne separately by the client.',
      'All medical diagnoses and treatment opinions are provided by the relevant licensed doctors or medical institutions; LionCare provides professional management and coordination services.',
      'Family health information is handled in line with Singapore’s PDPA (Personal Data Protection Act) requirements and used only to provide medical management services to you.',
      'Nothing on this page constitutes medical advice; in an emergency, contact local emergency services or go to the nearest hospital emergency department immediately.',
    ],
  },
};

export default contact;
