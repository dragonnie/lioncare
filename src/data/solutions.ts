// Source: PDF p.4-7
import type { SolutionsData } from './schema';

export const solutions: { zh: SolutionsData; en: SolutionsData } = {
  zh: {
    title: '四大解决方案',
    solutions: [
      {
        id: 'fast-access',
        title: '医疗极速通道',
        englishTitle: 'Fast access & coordination',
        taglineLabel: '核心价值',
        tagline: '当家庭真正需要医疗资源时，减少等待、沟通和协调成本。',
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
            note: '连接中国医院及专家资源，协助资料与流程衔接',
          },
          {
            region: '跨境后勤',
            coreServices: '病历翻译 / 医疗签证 / 用车等',
            note: '按实际需求提供配套协调服务',
          },
        ],
        serviceBoundary: {
          label: '服务边界',
          text: '"极速通道/优先协调"代表狮城医管家协助提高信息与流程效率，不等于承诺插队、固定时间就诊或保证医院资源。具体预约与医疗安排受医生、医院、床位、检查及临床优先级等实际条件影响。',
        },
        feeLogic: {
          label: '收费逻辑',
          items: [
            '会员享有优先需求受理与医疗协调入口。',
            '陪诊、翻译、特定加急协调及其他标准服务按次收费。',
            '医生问诊、检查、医院、药品、住院及手术等第三方医疗费用由客户另行承担。',
          ],
        },
      },
      {
        id: 'major-illness',
        title: '重大疾病全案管理',
        englishTitle: 'Major illness case management',
        tagline: '从"找一个专家"升级为"管理一次重大医疗决策"。',
        headers: ['阶段', '服务动作'],
        rows: [
          { stage: '发现重大疾病', action: '接收需求、梳理病情和现有医疗资料' },
          { stage: '病历整理', action: '整理检查、病历、影像及既往治疗信息' },
          { stage: '第二诊疗意见', action: '判断需要的专科方向，并匹配中国/全球相关专家' },
          { stage: '专家资源', action: '组织专家咨询或多学科会诊协调' },
          { stage: '治疗决策', action: '协助客户理解不同医疗路径、资源与下一步选择' },
          { stage: '医疗协调', action: '协调新加坡/中国医院、住院、手术、检查等事项' },
          { stage: '前沿治疗', action: '在合规边界内提供临床试验及前沿治疗信息咨询' },
          { stage: '治疗跟踪', action: '按项目范围进行医疗流程与资料协调' },
          { stage: '康复阶段', action: '衔接康复、营养及后续随访资源' },
        ],
        pricingRelation: {
          label: '会员权益与项目收费关系',
          items: [
            '年度会员包含1次重大医疗决策支持的基础协调与资料梳理。',
            '涉及外部专家会诊、MDT、深度病历分析、跨境治疗、住院/手术协调等复杂服务时，按专业项目或全案管理另行报价。',
            '所有医疗诊断和治疗意见由相应持牌医生或医疗机构提供。',
          ],
        },
      },
      {
        id: 'proactive-health',
        title: '主动健康与生命质量',
        englishTitle: 'Proactive health & quality of life',
        tagline: '让会员即使没有重大疾病，也能在一年中持续感受到家庭医疗管理价值。',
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
          text: '体检、疫苗、营养、康复等是提升会员年度使用频率和续费感知的重要触点；涉及辅助生殖、干细胞、临床试验等监管程度较高的项目，产品名称、销售话术和交付流程以具体资质、适应证和当地法规为边界。',
        },
      },
      {
        id: 'dual-home',
        title: '中新双主场医疗管家',
        englishTitle: 'China–Singapore dual-home care',
        tagline: '核心不是简单提供两地资源，而是解决家庭同时面对两套医疗体系时的信息、决策与执行问题。',
        headers: ['方向', '典型需求', '狮城医管家协调内容'],
        rows: [
          {
            direction: '中国 → 新加坡',
            typicalNeeds: '已有中国病历、用药或治疗记录，需要进入新加坡医疗体系',
            coordination: '病历整理与翻译、用药信息整理、医生咨询、专科/医院预约、检查/住院/手术协调',
          },
          {
            direction: '新加坡 → 中国',
            typicalNeeds: '希望获得中国专家第二意见或回国治疗',
            coordination: '新加坡病历整理、中国专家匹配、医院资源协调、住院/手术等流程衔接',
          },
          {
            direction: '跨境后勤',
            typicalNeeds: '因就医产生的跨境执行需求',
            coordination: '医疗签证、医学翻译、陪诊、用车等配套协调',
          },
        ],
        differentiation: {
          label: '差异化定位',
          text: '别人提供单点医疗资源，狮城医管家提供跨医疗体系的连接能力。',
        },
      },
    ],
  },
  en: {
    title: 'Four core solutions',
    solutions: [
      {
        id: 'fast-access',
        title: 'Fast access & coordination',
        englishTitle: 'Fast access & coordination',
        taglineLabel: 'Core value',
        tagline: 'When a family genuinely needs medical resources, reduce the cost of waiting, communication and coordination.',
        headers: ['Service area', 'Core services', 'Notes'],
        rows: [
          {
            region: 'Singapore',
            coreServices: 'Outpatient / tests / hospitalisation / surgery / medical accompaniment',
            note: 'Coordinates doctors, hospitals, tests and visit arrangements based on actual medical needs',
          },
          {
            region: 'China',
            coreServices: 'Outpatient / tests / hospitalisation / surgery / medical accompaniment',
            note: 'Connects to Chinese hospital and expert resources, assisting with documents and process hand-offs',
          },
          {
            region: 'Cross-border logistics',
            coreServices: 'Medical record translation / medical visas / car services, etc.',
            note: 'Supporting coordination services provided according to actual need',
          },
        ],
        serviceBoundary: {
          label: 'Service boundaries',
          text: '"Fast track / priority coordination" means LionCare helps improve the efficiency of information and processes. It is not a promise of queue-jumping, a fixed appointment time or guaranteed hospital resources. Specific appointments and medical arrangements remain subject to actual conditions such as doctors, hospitals, beds, test availability and clinical priority.',
        },
        feeLogic: {
          label: 'Fee logic',
          items: [
            'Members receive priority request intake and a medical coordination entry point.',
            'Accompaniment, translation, specific expedited coordination and other standard services are charged per use.',
            'Third-party medical fees — doctor consultations, tests, hospital, medication, hospitalisation and surgery — are borne separately by the client.',
          ],
        },
      },
      {
        id: 'major-illness',
        title: 'Major illness case management',
        englishTitle: 'Major illness case management',
        tagline: 'From "finding an expert" to "managing a major medical decision".',
        headers: ['Stage', 'Service actions'],
        rows: [
          { stage: 'Major illness identified', action: 'Receive the request, review the condition and existing medical documents' },
          { stage: 'Medical record organisation', action: 'Organise test results, records, imaging and prior treatment information' },
          { stage: 'Second opinion', action: 'Determine the required specialty direction and match relevant experts in China / globally' },
          { stage: 'Expert resources', action: 'Arrange expert consultations or multidisciplinary team (MDT) coordination' },
          { stage: 'Treatment decision', action: 'Help clients understand different care pathways, resources and next-step options' },
          { stage: 'Medical coordination', action: 'Coordinate Singapore / China hospitals, admission, surgery, tests and related arrangements' },
          { stage: 'Frontier treatment', action: 'Provide information on clinical trials and frontier treatments within compliance boundaries' },
          { stage: 'Treatment tracking', action: 'Coordinate medical processes and documents within the agreed project scope' },
          { stage: 'Recovery phase', action: 'Connect rehabilitation, nutrition and follow-up resources' },
        ],
        pricingRelation: {
          label: 'How membership benefits relate to project fees',
          items: [
            'The annual membership includes basic coordination and document organisation for one major medical decision per year.',
            'Complex services — external expert consultations, MDT, in-depth record analysis, cross-border treatment, hospitalisation / surgery coordination — are quoted separately as professional projects or full case management.',
            'All medical diagnoses and treatment opinions are provided by the relevant licensed doctors or medical institutions.',
          ],
        },
      },
      {
        id: 'proactive-health',
        title: 'Proactive health & quality of life',
        englishTitle: 'Proactive health & quality of life',
        tagline:
          'So that members keep feeling the value of family medical management throughout the year, even without a major illness.',
        headers: ['Sub-product', 'Main services'],
        rows: [
          { product: 'Annual precision health check', services: 'Check-up package design, provider selection, booking, report organisation and follow-up advice' },
          { product: 'Cancer risk management', services: 'Risk assessment, screening planning and long-term tracking' },
          { product: 'Family vaccination management', services: 'Vaccination planning, reminders and appointment coordination for children, adults and older people' },
          { product: 'Nutrition & rehabilitation', services: 'Connections to nutrition counselling, physiotherapy, psychological support and related resources' },
          { product: 'Fertility & life science', services: 'Assisted reproduction and evaluation of related frontier medical information and resources' },
        ],
        principles: {
          label: 'Product principles',
          text: 'Check-ups, vaccination, nutrition and rehabilitation are important touchpoints for raising annual usage and the perception of renewal value. For more heavily regulated areas such as assisted reproduction, stem cells and clinical trials, product naming, sales language and delivery processes are bound by the specific qualifications, indications and local regulations.',
        },
      },
      {
        id: 'dual-home',
        title: 'China–Singapore dual-home care',
        englishTitle: 'China–Singapore dual-home care',
        tagline:
          'The core is not simply providing resources in two places, but solving the information, decision and execution problems a family faces when dealing with two healthcare systems at once.',
        headers: ['Direction', 'Typical needs', 'What LionCare coordinates'],
        rows: [
          {
            direction: 'China → Singapore',
            typicalNeeds: 'Existing Chinese medical records, medication or treatment records, with a need to enter the Singapore healthcare system',
            coordination:
              'Record organisation and translation, medication information, doctor consultations, specialist / hospital appointments, and coordination of tests / hospitalisation / surgery',
          },
          {
            direction: 'Singapore → China',
            typicalNeeds: 'Seeking a second opinion from a Chinese expert or returning to China for treatment',
            coordination:
              'Singapore record organisation, Chinese expert matching, hospital resource coordination, and hand-offs for admission / surgery',
          },
          {
            direction: 'Cross-border logistics',
            typicalNeeds: 'Cross-border execution needs arising from seeking medical care',
            coordination: 'Supporting coordination for medical visas, medical interpretation, accompaniment and car services',
          },
        ],
        differentiation: {
          label: 'Differentiation',
          text: 'Others provide single-point medical resources; LionCare provides the ability to connect across healthcare systems.',
        },
      },
    ],
  },
};

export default solutions;
