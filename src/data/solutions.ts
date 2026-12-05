// Source: 《狮城医疗管家用户手册》p.2–p.7
import type { SolutionsData } from './schema';

export const solutions: { zh: SolutionsData; en: SolutionsData } = {
  zh: {
    title: '四大服务',
    englishTitle: 'Four primary services',
    intro:
      '就医管家、重疾管家、健康管家、跨境管家：覆盖日常看病、重大疾病、长期健康与中新两地四类真实场景，每一项都可以在年度会员内按需启动。',
    solutions: [
      {
        id: 'medical-access',
        title: '就医管家｜医疗极速通道，全家便捷无忧',
        englishTitle: 'MEDICAL ACCESS & COORDINATION',
        taglineLabel: '核心价值',
        tagline: '需要看病时，找对医生，跑通全流程。',
        intro:
          '就医管家管的，就是「看病这件事本身」：当家庭真正需要医疗资源时，我们帮您减少等待、沟通和协调的成本——新加坡与中国两地，门诊、检查、住院、手术、陪诊全程有人跑，可按需求启动门诊、检查、住院、手术及陪诊等医疗协调服务。同样，在中国，我们连接权威三甲医院网络，为您的家庭提供门诊、检查、住院、手术与陪诊的全程协调。',
        headers: ['服务区域', '核心服务', '说明'],
        rows: [
          {
            region: '新加坡',
            coreServices: '门诊 / 检查 / 住院 / 手术 / 陪诊',
            note: '根据实际医疗需求协调医生、医院、检查与就诊安排',
          },
          {
            region: '中国',
            coreServices: '门诊 / 检查 / 住院 / 手术 / 陪诊',
            note: '连接权威三甲医院网络与专家资源，协助资料与流程衔接',
          },
          {
            region: '跨境后勤',
            coreServices: '病历翻译 / 医疗签证 / 用车等',
            note: '按实际就医需求提供配套协调服务',
          },
        ],
        serviceBoundary: {
          label: '服务边界说明',
          text: '「优先协调／绿通安排」代表 LionCare 协助提高信息与流程效率，不等于承诺插队、固定时间就诊或保证医院资源；具体安排受医生、医院、床位、检查及临床优先级等实际条件影响。医生问诊、检查、医院、药品、住院及手术等第三方医疗费用由客户另行承担。',
        },
        feeLogic: {
          label: '收费逻辑',
          items: [
            '会员享有优先需求受理与医疗协调入口。',
            '陪诊、翻译、特定加急协调及其他标准服务按次收费。',
            '医生问诊、检查、医院、药品、住院及手术等第三方医疗费用由客户另行承担。',
          ],
        },
        catalog: {
          label: '服务项目',
          englishLabel: 'Service catalogue',
          headers: ['服务项目', '服务介绍'],
          items: [
            {
              name: '门诊绿通',
              description: '不限疾病种类，随时启动就医服务，保障客户及时就诊。',
            },
            {
              name: '线上会诊',
              description: '整理您的申请情况，咨询专家，并根据专家建议整理资料发送给客户。',
            },
            {
              name: '住院绿通',
              description:
                '根据您的需求，专属服务人员可与医院协商，尽快帮助客户安排住院床位，并协调住院相关事项。',
            },
            {
              name: '手术绿通',
              description:
                '若您有手术需求，协助安排主任或院士以上级别的专家门诊面诊，并安排住院与手术。',
            },
            {
              name: '检查加急',
              description: '帮助客户将检查安排提前。',
            },
            {
              name: '新加坡陪诊',
              description: '协助客户处理就医事宜，代挂号、取药等。',
            },
            {
              name: '基因检测',
              description:
                '针对华人数据库的重大疾病基因检测，更具针对性；由新加坡本地权威实验室完成。',
            },
            {
              name: '新加坡体检',
              description:
                '提供优秀的体检机构与 JCI AAA 体检服务，体检后提供报告解读及后续健康管理服务。国际权威医院官方合作，打造以「筛查效果」为衡量标准的医疗级体检，由全科或专科医生解读体检报告，避免直接由咨询师解读。',
            },
            {
              name: '远程咨询',
              description:
                '利用现代化通讯设备，突破语言、地域限制，由海外权威医院的医学专家或多学科团队根据患者提供的病历资料，对疾病进行进一步诊断和分析，并提出个性化治疗建议，供患者及其国内主治医生参考。',
            },
            {
              name: '疫苗注射',
              description:
                '与知名诊所合作，提供安全可靠的 HPV 疫苗、儿童疫苗以及其他最新疫苗的接种。',
            },
            {
              name: '辅助生殖试管婴儿',
              description:
                '与权威医院及生育中心合作，通过先进的医疗技术、治疗手段及药物方案，为不孕不育需求人群提供私人专属的医疗解决方案。',
            },
          ],
        },
      },
      {
        id: 'major-illness',
        title: '重疾管家｜重大疾病全案全程管理',
        englishTitle: 'MAJOR ILLNESS CONCIERGE',
        taglineLabel: '核心价值',
        tagline: '从确诊到康复，有人陪您走每一步。',
        intro:
          '当「重大疾病」四个字突然出现在一个家庭面前，最难的往往不是没有医院，而是不知道下一步该相信谁、找谁、怎么决定。重疾管家把一次重大医疗决策，变成一套有人全程陪伴的管理流程——从「找一个专家」，升级为「管理一次重大医疗决策」：从发现疾病的第一时间到治疗、康复，我们始终在您身边。',
        headers: ['阶段', 'LionCare 为您做什么'],
        rows: [
          { stage: '发现重大疾病', action: '第一时间接收需求，梳理病情与现有医疗资料，稳定您的下一步方向' },
          { stage: '病历整理', action: '整理检查报告、病历、影像及既往治疗信息，形成清晰完整的诊疗资料包' },
          { stage: '第二诊疗意见', action: '判断需要的专科方向，匹配中国及全球相关领域权威专家，让诊断更确定' },
          { stage: '专家资源', action: '组织专家咨询或多学科会诊（MDT）协调，汇集多方专业意见' },
          { stage: '治疗决策', action: '协助您理解不同医疗路径、资源与下一步选择，让全家决策更有底气' },
          { stage: '医疗协调', action: '协调新加坡／中国医院的住院、手术、检查等事项，减少等待与奔波' },
          { stage: '前沿治疗', action: '在合规边界内提供临床试验及前沿治疗信息咨询，多一份希望与选择' },
          { stage: '治疗跟踪', action: '按项目范围进行医疗流程与资料协调，让治疗过程有序推进' },
          { stage: '康复阶段', action: '衔接康复、营养及后续随访资源，帮助家庭回归正常生活' },
        ],
        pricingRelation: {
          label: '会员权益与费用说明',
          items: [
            '年度会员包含每年 1 次重大医疗决策支持（含基础协调与病历资料梳理）。',
            '涉及外部专家会诊、多学科会诊（MDT）、深度病历分析、跨境治疗、住院／手术协调等复杂服务时，按项目另行透明报价。',
            '所有医疗诊断和治疗意见均由相应持牌医生或医疗机构提供；LionCare 提供的是专业的管理与协调服务。',
            '线上会诊专家列表详见「医疗网络」页。',
          ],
        },
      },
      {
        id: 'proactive-health',
        title: '健康管家｜主动健康与生命质量管理',
        englishTitle: 'PROACTIVE HEALTH CONCIERGE',
        taglineLabel: '核心价值',
        tagline: '还没生病时，也有人长期管理。',
        intro:
          '健康管家管的，是「还没生病的那段时间」：即使全家都没有重大疾病，我们也让您的会员身份在一年中持续发挥价值——把体检、疫苗、癌症筛查、营养与康复管起来。',
        headers: ['二级产品', '主要服务'],
        rows: [
          { product: '年度精准体检', services: '体检项目设计、机构选择、预约、报告整理与后续建议' },
          { product: '癌症风险管理', services: '风险评估、筛查规划与长期跟踪' },
          { product: '家庭疫苗管理', services: '儿童、成人及老人疫苗规划、提醒与接种协调' },
          { product: '营养与康复', services: '营养咨询、物理治疗、心理支持等资源连接' },
          { product: '生育与生命科技', services: '辅助生殖及相关前沿医疗信息与资源评估' },
        ],
        principles: {
          label: '产品原则',
          text: '体检、疫苗、营养、康复等服务是提升会员年度使用价值的重要触点；涉及辅助生殖、干细胞、临床试验等监管程度较高的项目，一切以具体资质、适应证和当地法规为边界，销售与交付全程合规。',
        },
      },
      {
        id: 'cross-border',
        title: '跨境管家｜中新两地，一套流程走通',
        englishTitle: 'CHINA–SINGAPORE CROSS-BORDER CARE',
        taglineLabel: '核心价值',
        tagline: '两套医疗体系，一套流程走通。',
        intro:
          '很多家庭的医疗生活分布在两个国家——长辈在中国、孩子在新加坡，或两地之间频繁往返。真正的难题不是「缺少资源」，而是两套医疗体系的信息、语言与流程如何衔接。跨境管家，解决的正是家庭同时面对中国、新加坡两套医疗体系时的信息、决策与执行问题。',
        headers: ['方向', '您的典型需求', 'LionCare 协调内容'],
        rows: [
          {
            direction: '中国 → 新加坡',
            typicalNeeds: '已有中国病历、用药或治疗记录，需要进入新加坡医疗体系',
            coordination:
              '病历整理与翻译、用药信息整理、医生咨询、专科／医院预约、检查／住院／手术协调',
          },
          {
            direction: '新加坡 → 中国',
            typicalNeeds: '希望获得中国专家第二意见，或回国治疗',
            coordination: '新加坡病历整理、中国专家匹配、医院资源协调、住院／手术等流程衔接',
          },
          {
            direction: '跨境后勤',
            typicalNeeds: '因就医产生的各项跨境执行需求',
            coordination: '医疗签证、医学翻译、陪诊、用车等配套协调',
          },
        ],
        differentiation: {
          label: '差异化定位',
          text: '别人提供的是单点医疗资源，LionCare 提供的是跨医疗体系的连接能力——让您的病历、用药与就医记录在两地之间无缝衔接。',
        },
      },
    ],
  },
  en: {
    title: 'Four primary services',
    englishTitle: 'Four primary services',
    intro:
      'Medical access, major illness, proactive health and cross-border concierge cover four real situations: everyday care, major illness, long-term health, and life between China and Singapore. Each can be activated on demand within the annual membership.',
    solutions: [
      {
        id: 'medical-access',
        title: 'Medical Access Concierge | fast access, ease for the whole family',
        englishTitle: 'MEDICAL ACCESS & COORDINATION',
        taglineLabel: 'Core value',
        tagline: 'When care is needed, find the right doctor and run the whole process.',
        intro:
          'The medical access concierge manages “seeing a doctor” itself: when a family genuinely needs medical resources, we reduce the cost of waiting, communication and coordination. In both Singapore and China, outpatient care, tests, hospitalisation, surgery and accompaniment are run for you, and medical coordination services can be activated on demand. In China we connect to an authoritative tertiary-hospital network to provide end-to-end coordination for outpatient care, tests, hospitalisation, surgery and accompaniment.',
        headers: ['Service area', 'Core services', 'Notes'],
        rows: [
          {
            region: 'Singapore',
            coreServices: 'Outpatient / tests / hospitalisation / surgery / accompaniment',
            note: 'Coordinates doctors, hospitals, tests and visit arrangements based on actual medical needs',
          },
          {
            region: 'China',
            coreServices: 'Outpatient / tests / hospitalisation / surgery / accompaniment',
            note: 'Connects to an authoritative tertiary-hospital network and specialist resources, assisting with documents and process hand-offs',
          },
          {
            region: 'Cross-border logistics',
            coreServices: 'Medical record translation / medical visas / car services',
            note: 'Supporting coordination provided according to actual care needs',
          },
        ],
        serviceBoundary: {
          label: 'Service boundaries',
          text: '“Priority coordination / green channel” means LionCare helps improve the efficiency of information and processes. It is not a promise of queue-jumping, a fixed appointment time or guaranteed hospital resources. Specific arrangements depend on actual conditions such as doctors, hospitals, beds, test availability and clinical priority. Third-party medical fees — doctor consultations, tests, hospitals, medication, hospitalisation and surgery — are borne separately by the client.',
        },
        feeLogic: {
          label: 'Fee logic',
          items: [
            'Members receive priority request intake and a medical coordination entry point.',
            'Accompaniment, translation, specific expedited coordination and other standard services are charged per use.',
            'Third-party medical fees — doctor consultations, tests, hospitals, medication, hospitalisation and surgery — are borne separately by the client.',
          ],
        },
        catalog: {
          label: 'Service catalogue',
          englishLabel: 'Service catalogue',
          headers: ['Service', 'What it covers'],
          items: [
            {
              name: 'Outpatient green channel',
              description:
                'Any condition, at any time: medical access is activated promptly so the client can be seen in time.',
            },
            {
              name: 'Online consultation',
              description:
                'We organise your request, consult the specialist, and send you the compiled recommendations.',
            },
            {
              name: 'Hospitalisation green channel',
              description:
                'Where needed, a dedicated service officer negotiates with the hospital to arrange a bed as soon as possible and coordinates admission-related matters.',
            },
            {
              name: 'Surgery green channel',
              description:
                'For surgical needs, we help arrange an outpatient consultation with a department head or academician-level specialist, then coordinate admission and surgery.',
            },
            {
              name: 'Expedited tests',
              description: 'We help bring your test appointments forward.',
            },
            {
              name: 'Singapore medical accompaniment',
              description:
                'Assistance with care-related matters, including appointment registration and medication collection.',
            },
            {
              name: 'Genetic testing',
              description:
                'Major-illness genetic testing tailored to Chinese population databases, carried out by an authoritative local laboratory in Singapore.',
            },
            {
              name: 'Singapore health check',
              description:
                'Access to leading providers and JCI AAA health-check services, with report interpretation and follow-up health management. Delivered in official partnership with internationally authoritative hospitals, designed as a medical-grade check-up measured by screening effectiveness, with reports interpreted by general practitioners or specialists rather than consultants.',
            },
            {
              name: 'Remote consultation',
              description:
                'Using modern communication technology to overcome language and geography, specialists or multidisciplinary teams at authoritative overseas hospitals review the patient’s records, analyse the condition further and provide personalised treatment recommendations for the patient and their treating physician at home.',
            },
            {
              name: 'Vaccination',
              description:
                'Partnerships with well-known clinics provide safe and reliable HPV, childhood and other up-to-date vaccinations.',
            },
            {
              name: 'Assisted reproduction / IVF',
              description:
                'Partnerships with authoritative hospitals and fertility centres provide private, tailored medical solutions for people with fertility needs, using advanced techniques, treatments and medication protocols.',
            },
          ],
        },
      },
      {
        id: 'major-illness',
        title: 'Major Illness Concierge | full-case management',
        englishTitle: 'MAJOR ILLNESS CONCIERGE',
        taglineLabel: 'Core value',
        tagline: 'From diagnosis to recovery, someone walks every step with you.',
        intro:
          'When the words “major illness” appear in a family’s life, the hardest part is rarely the absence of hospitals — it is not knowing whom to trust, whom to ask, or how to decide. The major illness concierge turns one major medical decision into a managed process with someone alongside you throughout: from “finding an expert” to “managing a major medical decision”, from the first moment of discovery through treatment and recovery.',
        headers: ['Stage', 'What LionCare does for you'],
        rows: [
          { stage: 'Major illness identified', action: 'Receive the request immediately, review the condition and existing medical documents, and stabilise your next step' },
          { stage: 'Record organisation', action: 'Organise test reports, medical records, imaging and prior treatment into a clear and complete clinical dossier' },
          { stage: 'Second opinion', action: 'Determine the specialty required and match leading experts in China and globally, making the diagnosis more certain' },
          { stage: 'Expert resources', action: 'Organise expert consultations or multidisciplinary team (MDT) coordination, gathering multiple professional opinions' },
          { stage: 'Treatment decision', action: 'Help you understand different care pathways, resources and next-step options, so the whole family can decide with confidence' },
          { stage: 'Medical coordination', action: 'Coordinate hospitalisation, surgery and tests at hospitals in Singapore and China, reducing waiting and travel' },
          { stage: 'Frontier treatment', action: 'Provide information on clinical trials and frontier treatments within compliance boundaries — one more hope and one more option' },
          { stage: 'Treatment tracking', action: 'Coordinate medical processes and documents within the agreed project scope, keeping treatment orderly' },
          { stage: 'Recovery', action: 'Connect rehabilitation, nutrition and follow-up resources to help the family return to normal life' },
        ],
        pricingRelation: {
          label: 'Membership benefits and fees',
          items: [
            'The annual membership includes one major medical decision support per year, covering basic coordination and medical record review.',
            'Complex services — external expert consultations, MDT, in-depth record analysis, cross-border treatment, hospitalisation / surgery coordination — are quoted transparently and separately as projects.',
            'All medical diagnoses and treatment opinions are provided by the relevant licensed doctors or medical institutions; LionCare provides professional management and coordination services.',
            'The list of online consultation specialists is provided on the Medical Network page.',
          ],
        },
      },
      {
        id: 'proactive-health',
        title: 'Proactive Health Concierge | proactive health and quality of life',
        englishTitle: 'PROACTIVE HEALTH CONCIERGE',
        taglineLabel: 'Core value',
        tagline: 'Even before illness, someone manages your family’s health over the long term.',
        intro:
          'The proactive health concierge looks after “the time before illness”: even when no one in the family has a major illness, your membership keeps delivering value throughout the year — managing check-ups, vaccination, cancer screening, nutrition and rehabilitation.',
        headers: ['Sub-product', 'Main services'],
        rows: [
          { product: 'Annual precision health check', services: 'Check-up design, provider selection, booking, report organisation and follow-up advice' },
          { product: 'Cancer risk management', services: 'Risk assessment, screening planning and long-term tracking' },
          { product: 'Family vaccination management', services: 'Vaccination planning, reminders and appointment coordination for children, adults and older people' },
          { product: 'Nutrition and rehabilitation', services: 'Connections to nutrition counselling, physiotherapy and psychological support' },
          { product: 'Fertility and life science', services: 'Assisted reproduction and evaluation of related frontier medical information and resources' },
        ],
        principles: {
          label: 'Product principles',
          text: 'Check-ups, vaccination, nutrition and rehabilitation are important touchpoints for raising the annual value members receive. For more heavily regulated areas such as assisted reproduction, stem cells and clinical trials, everything is bounded by the specific qualifications, indications and local regulations, with compliant sales and delivery throughout.',
        },
      },
      {
        id: 'cross-border',
        title: 'Cross-border Concierge | one workflow across China and Singapore',
        englishTitle: 'CHINA–SINGAPORE CROSS-BORDER CARE',
        taglineLabel: 'Core value',
        tagline: 'Two healthcare systems, one workflow.',
        intro:
          'Many families live their medical lives in two countries — parents in China, children in Singapore, or frequent travel between the two. The real difficulty is not a “lack of resources” but how the information, language and processes of two healthcare systems connect. The cross-border concierge solves precisely the information, decision and execution problems a family faces when dealing with both systems at once.',
        headers: ['Direction', 'Your typical need', 'What LionCare coordinates'],
        rows: [
          {
            direction: 'China → Singapore',
            typicalNeeds: 'Existing Chinese medical records, medication or treatment records, with a need to enter the Singapore healthcare system',
            coordination:
              'Record organisation and translation, medication information, doctor consultations, specialist / hospital appointments, and coordination of tests / hospitalisation / surgery',
          },
          {
            direction: 'Singapore → China',
            typicalNeeds: 'Seeking a second opinion from a Chinese specialist, or returning to China for treatment',
            coordination:
              'Singapore record organisation, Chinese specialist matching, hospital resource coordination, and hand-offs for hospitalisation / surgery',
          },
          {
            direction: 'Cross-border logistics',
            typicalNeeds: 'Cross-border execution needs arising from seeking care',
            coordination: 'Supporting coordination for medical visas, medical interpretation, accompaniment and car services',
          },
        ],
        differentiation: {
          label: 'Differentiation',
          text: 'Others provide single-point medical resources; LionCare provides the ability to connect across healthcare systems — so your records, medication and care history move seamlessly between the two places.',
        },
      },
    ],
  },
};

export default solutions;
