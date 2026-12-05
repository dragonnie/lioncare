// Source: 《狮城医疗管家用户手册》(2026-11) —— 全站内容唯一口径
// 说明：zh / en 双语数据共用以下 interface，保证两侧结构同构、逐字段翻译对照。

/* ============ 1. 品牌与站点 ============ */

export interface SiteData {
  /** 品牌名：LIONCARE */
  name: string;
  /** 品牌副行：Singapore Health Concierge · 狮城医疗管家 */
  brandLine: string;
  /** 产品名：家庭医疗管家 / Family Medical Concierge */
  productName: string;
  /** 产品标识：LionCare Family Medical Concierge */
  packageName: string;
  /** 主标语（手册封面 + 产品页） */
  tagline: string;
  /** 短 slogan（手册封面定位语） */
  slogan: string;
  /** 首页收尾区标题（避免与 hero slogan 重复） */
  closing: string;
  /** 所在地：新加坡 / Singapore */
  location: string;
  /** 页脚文档标识 */
  docLabel: string;
  /** 运营主体（手册封底） */
  legalName: string;
  /** 信任信号栏：仅使用手册可核对的事实 */
  stats: {
    number: string;
    /** 本地语言 label */
    label: string;
    /** English label（与 label 相同时可省略翻译） */
    labelEn: string;
  }[];
}

/* ============ 2. 导航 ============ */

export interface NavItem {
  label: string;
  /** 不含 locale 前缀的站内路径，如 /network/ */
  href: string;
}

export interface NavData {
  items: NavItem[];
}

/* ============ 3. 首页 ============ */

export interface ArchitectureRow {
  layer: string;
  product: string;
  role: string;
}

export interface ProductArchitecture {
  headline: string;
  base: string;
  solutions: string;
  services: string;
  headers: string[];
  rows: ArchitectureRow[];
}

export interface LabeledText {
  label: string;
  text: string;
}

export interface LabeledList {
  label: string;
  items: string[];
}

/** 家庭痛点（手册 p.2「为什么需要 LionCare」） */
export interface PainPoint {
  title: string;
  question: string;
  answer: string;
}

export interface HomeData {
  hero: {
    title: string;
    englishTitle: string;
  };
  valueProposition: LabeledText;
  roleNote: LabeledText;
  painPoints: {
    kicker: string;
    label: string;
    englishLabel: string;
    intro: string;
    items: PainPoint[];
  };
  positioning: {
    label: string;
    englishLabel: string;
    title: string;
    subtitle: string;
    body: string;
  };
  architecture: ProductArchitecture;
  advantages: {
    label: string;
    englishLabel: string;
    intro: string;
    network: string;
    networkLabel: string;
    culture: string;
    cultureLabel: string;
    response: string;
    responseLabel: string;
    reasonsLabel: string;
    reasons: { title: string; text: string }[];
  };
}

/* ============ 4. 年度会员 ============ */

export interface MembershipBenefit {
  title: string;
  description: string;
}

export interface JourneyStep {
  /** Day 0 / Day 1–7 / … / 续约 */
  time: string;
  /** 客户体验 */
  experience: string;
}

export interface MembershipData {
  title: string;
  englishTitle: string;
  intro: string;
  benefitsLabel: string;
  benefits: MembershipBenefit[];
  /** 价格牌标题：年度会员 / Annual membership */
  priceLabel: string;
  /** S$1899 / 年 / 家庭 */
  price: string;
  priceUnit: string;
  priceHighlight: string;
  inclusionsLabel: string;
  journey: {
    label: string;
    englishLabel: string;
    headers: string[];
    steps: JourneyStep[];
    note: string;
  };
}

/* ============ 5. 四大服务 ============ */

export interface SolutionBase {
  id: string;
  title: string;
  englishTitle: string;
  taglineLabel?: string;
  tagline: string;
  headers: string[];
  serviceBoundary?: LabeledText;
  feeLogic?: LabeledList;
  pricingRelation?: LabeledList;
  principles?: LabeledText;
  differentiation?: LabeledText;
}

export interface SolutionsData {
  title: string;
  englishTitle: string;
  intro: string;
  solutions: Solution[];
}

export interface ServiceItem {
  name: string;
  description: string;
}

/** 服务一｜就医管家 */
export interface MedicalAccessSolution extends SolutionBase {
  id: string;
  intro: string;
  rows: { region: string; coreServices: string; note: string }[];
  serviceBoundary: LabeledText;
  feeLogic: LabeledList;
  catalog: {
    label: string;
    englishLabel: string;
    headers: string[];
    items: ServiceItem[];
  };
}

/** 服务二｜重疾管家 */
export interface MajorIllnessSolution extends SolutionBase {
  id: string;
  intro: string;
  rows: { stage: string; action: string }[];
  pricingRelation: LabeledList;
}

/** 服务三｜健康管家 */
export interface ProactiveHealthSolution extends SolutionBase {
  id: string;
  intro: string;
  rows: { product: string; services: string }[];
  principles: LabeledText;
}

/** 服务四｜跨境管家 */
export interface CrossBorderSolution extends SolutionBase {
  id: string;
  intro: string;
  rows: { direction: string; typicalNeeds: string; coordination: string }[];
  differentiation: LabeledText;
}

export type Solution =
  | MedicalAccessSolution
  | MajorIllnessSolution
  | ProactiveHealthSolution
  | CrossBorderSolution;

/* ============ 6. 会员与费用 ============ */

export interface PricingTier {
  tier: string;
  product: string;
  logic: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface PricingData {
  title: string;
  englishTitle: string;
  intro: string;
  headers: string[];
  tiers: PricingTier[];
  principles: LabeledList;
  faq: {
    label: string;
    englishLabel: string;
    items: FaqItem[];
  };
}

/* ============ 7. 医疗网络 ============ */

export interface HospitalGroup {
  label: string;
  englishLabel: string;
  items: string[];
}

export interface ConsultingExpert {
  /** 序号 */
  index: string;
  name: string;
  /** 领军/权威等定位标签 */
  role: string;
  /** 机构 · 科室 · 职称 */
  institution: string;
  /** 擅长领域 */
  specialty: string;
}

export interface NetworkData {
  title: string;
  englishTitle: string;
  intro: string;
  hospitalsLabel: string;
  hospitalsIntro: string;
  groups: HospitalGroup[];
  experts: {
    label: string;
    englishLabel: string;
    intro: string;
    headers: string[];
    items: ConsultingExpert[];
  };
  note: string;
}

/* ============ 8. 管理团队 ============ */

export interface TeamMember {
  name: string;
  englishName: string;
  role: string;
  englishRole: string;
  /** 头像（4:5 肖像，public 路径） */
  avatar?: string;
  quote: string;
  bio: string[];
  focus: string[];
}

export interface TeamData {
  title: string;
  englishTitle: string;
  intro: string;
  members: TeamMember[];
  principles: {
    label: string;
    englishLabel: string;
    items: { title: string; text: string }[];
  };
}

/* ============ 9. 询价表单 ============ */

export interface InquiryFormData {
  nameLabel: string;
  namePlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  submit: string;
  submitting: string;
  success: string;
  error: string;
  requiredName: string;
  requiredPhone: string;
  invalidPhone: string;
  invalidEmail: string;
  duplicate: string;
  duplicateFallback: string;
  /** 服务端限流(429):同一网络 10 分钟内提交次数过多 */
  rateLimited: string;
  toastClose: string;
}

export interface InquiryData {
  title: string;
  englishTitle: string;
  intro: string;
  form: InquiryFormData;
}

/* ============ 10. 联系方式 ============ */

export interface ContactChannel {
  label: string;
  /** 展示值 */
  value: string;
  /** 可选链接（tel: / https:） */
  href?: string;
  icon?: string;
  title?: string;
  /** 补充说明（如人工服务响应口径） */
  note?: string;
}

export interface ContactData {
  title: string;
  englishTitle: string;
  intro: string;
  channels: ContactChannel[];
  legalName: string;
  addressLines: string[];
  disclaimers: string[];
}
