// Source: PDF p.1-11（统一类型定义，覆盖全部内容域）
// 说明：zh / en 双语数据共用以下 interface，保证两侧结构同构、逐字段翻译对照。

/* ============ 1. 品牌与站点 —— PDF p.1 ============ */

export interface SiteData {
  /** 品牌名：LIONCARE */
  name: string;
  /** 品牌副行：Singapore Health Concierge · 狮城医管家 */
  brandLine: string;
  /** 产品名：家庭医疗管家 / Family Medical Concierge */
  productName: string;
  /** 产品包名：首发产品包 / Launch Package */
  packageName: string;
  /** 主标语（PDF p.1 主标题） */
  tagline: string;
  /** 短 slogan（自 PDF p.1 核心价值主张提炼，不含额外承诺） */
  slogan: string;
  /** 所在地：新加坡 / Singapore */
  location: string;
  /** 文档页脚标识：LIONCARE · Product Package Draft · 2026 */
  docLabel: string;
  /** 信任信号栏：仅使用 PDF 可推导事实，不虚构数字 */
  stats: {
    number: string;
    /** 本地语言 label */
    label: string;
    /** English label（与 label 相同时可省略翻译） */
    labelEn: string;
  }[];
}

/* ============ 2. 导航 —— 依 PDF 内容域整理（PDF 未直接提供导航） ============ */

export interface NavItem {
  /** 导航显示文案 */
  label: string;
  /** 不含 locale 前缀的站内路径，如 /membership/ */
  href: string;
}

export interface NavData {
  items: NavItem[];
}

/* ============ 3. 首页 —— PDF p.1-2 ============ */

/** 产品架构表格行 */
export interface ArchitectureRow {
  /** 层级：会员底座 / 解决方案1-4 */
  layer: string;
  /** 产品名称 */
  product: string;
  /** 核心作用 */
  role: string;
}

/** 产品架构：1 个年度会员底座 + 4 大解决方案 + N 项标准服务 */
export interface ProductArchitecture {
  /** 架构总述 */
  headline: string;
  /** “1”对应文案 */
  base: string;
  /** “4”对应文案 */
  solutions: string;
  /** “N”对应文案 */
  services: string;
  /** 表头：层级 / 产品 / 核心作用 */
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

export interface HomeData {
  hero: {
    /** 家庭医疗管家｜首发产品包 */
    title: string;
    /** Family Medical Concierge · Launch Package */
    englishTitle: string;
  };
  launchStrategy: LabeledText;
  valueProposition: LabeledText;
  positioning: {
    label: string;
    /** Launch positioning（PDF 原文英文） */
    englishLabel: string;
    /** LionCare Family Medical Concierge */
    title: string;
    /** 家庭医疗管家 / Family Medical Concierge */
    subtitle: string;
    body: string;
    priceLabel: string;
    /** 产品名称（去价格化后，显示产品名而非金额） */
    price: string;
  };
  architecture: ProductArchitecture;
}

/* ============ 4. 年度会员 —— PDF p.2-3 ============ */

export interface MembershipBenefit {
  /** 权益标题（保留 PDF 中的英文原词） */
  title: string;
  description: string;
}

/** 首发只做一档的理由（PDF p.2） */
export interface LaunchTierReason {
  title: string;
  detail: string;
}

/** 首发阶段为什么只做这一档？ */
export interface SingleTierRationale {
  label: string;
  reasons: LaunchTierReason[];
}

export interface MembershipData {
  /** 年度会员｜五项核心权益 */
  title: string;
  /** What the family receives every year */
  englishTitle: string;
  intro: string;
  benefitsLabel: string;
  benefits: MembershipBenefit[];
  price: string;
  singleTier: SingleTierRationale;
}

/* ============ 5. 四大解决方案 —— PDF p.4-7 ============ */

export interface SolutionBase {
  /** 稳定标识，用于锚点/路由 */
  id: string;
  title: string;
  /** PDF 中的英文副标题 */
  englishTitle: string;
  /** 一句话价值说明的标签（PDF 有则填，如"核心价值"） */
  taglineLabel?: string;
  tagline: string;
  /** 表格表头 */
  headers: string[];
  /** 服务边界声明（仅部分方案） */
  serviceBoundary?: LabeledText;
  /** 收费逻辑（仅部分方案） */
  feeLogic?: LabeledList;
  /** 会员权益与项目收费关系（仅部分方案） */
  pricingRelation?: LabeledList;
  /** 产品原则（仅部分方案） */
  principles?: LabeledText;
  /** 差异化定位（仅部分方案） */
  differentiation?: LabeledText;
}

export interface SolutionsData {
  title: string;
  solutions: Solution[];
}

/** 解决方案一｜医疗极速通道 */
export interface FastAccessSolution extends SolutionBase {
  id: string;
  rows: {
    region: string;
    coreServices: string;
    note: string;
  }[];
  serviceBoundary: LabeledText;
  feeLogic: LabeledList;
}

/** 解决方案二｜重大疾病全案管理 */
export interface MajorIllnessSolution extends SolutionBase {
  id: string;
  rows: {
    stage: string;
    action: string;
  }[];
  pricingRelation: LabeledList;
}

/** 解决方案三｜主动健康与生命质量 */
export interface ProactiveHealthSolution extends SolutionBase {
  id: string;
  rows: {
    product: string;
    services: string;
  }[];
  principles: LabeledText;
}

/** 解决方案四｜中新双主场医疗管家 */
export interface DualHomeSolution extends SolutionBase {
  id: string;
  rows: {
    direction: string;
    typicalNeeds: string;
    coordination: string;
  }[];
  differentiation: LabeledText;
}

export type Solution =
  | FastAccessSolution
  | MajorIllnessSolution
  | ProactiveHealthSolution
  | DualHomeSolution;

/* ============ 6. 服务旅程 —— PDF p.9 ============ */

export interface JourneyStep {
  /** Day 0 / Day 1–7 / … / Renewal */
  time: string;
  /** 客户体验 */
  experience: string;
  /** 产品动作 */
  action: string;
}

export interface JourneyData {
  /** 客户全年服务旅程 */
  title: string;
  /** A full-year relationship */
  englishTitle: string;
  headers: string[];
  steps: JourneyStep[];
  renewal: LabeledList;
}

/* ============ 7. 收费结构 —— PDF p.8 ============ */

export interface PricingTier {
  /** 第一层-第四层 */
  tier: string;
  /** 年度会员 / 标准服务 / 专业项目 / 全案管理 */
  product: string;
  logic: string;
}

export interface PricingData {
  /** N 项服务SKU 与收费结构 */
  title: string;
  /** Membership relationship + paid services */
  englishTitle: string;
  intro: string;
  headers: string[];
  tiers: PricingTier[];
  principles: LabeledList;
}

/* ============ 8. 销售表达 —— PDF p.10 ============ */

export interface SalesScenario {
  /** 客户场景 */
  scenario: string;
  /** 销售切入 */
  approach: string;
}

export interface SalesData {
  /** 销售表达与首批用户策略 */
  title: string;
  /** How to sell the launch package */
  englishTitle: string;
  intro: string;
  scenarioHeaders: string[];
  scenarios: SalesScenario[];
  targetLabel: string;
  targets: string[];
  scriptLabel: string;
  script: string;
}

/* ============ 9. 数字化交付与首发边界 —— PDF p.11 ============ */

export interface DashboardData {
  /** 数字化交付与首发版本边界 */
  title: string;
  /** Launch scope */
  englishTitle: string;
  /** Family Health Dashboard｜家庭健康账户 */
  productName: string;
  featuresLabel: string;
  features: string[];
  mvp: LabeledText;
  exclusions: LabeledText;
  finalDefinition: LabeledText;
}

/* ============ 10. 关于我们（占位页，仅用 PDF 可推导事实） ============ */

export interface AboutFact {
  label: string;
  value: string;
  /** 对应 PDF 页码 */
  source: string;
}

export interface AboutData {
  title: string;
  englishTitle: string;
  intro: string;
  facts: AboutFact[];
  positioning: LabeledText;
  /** 团队信息（仅 PDF 明确出现的事实） */
  team: LabeledText;
  /** 本页占位说明 */
  note: string;
  isPlaceholder: boolean;
}

/* ============ 11. 典型服务场景（占位页，替代“成功案例”） ============ */

export interface CaseScenario {
  id: string;
  title: string;
  /** 场景背景（源自 PDF 客户场景/解决方案，不含真实客户信息） */
  situation: string;
  /** 客户诉求 */
  need: string;
  /** LionCare 对应服务 */
  service: string;
  /** 对应解决方案 */
  solution: string;
  source: string;
  isPlaceholder: true;
}

export interface CasesData {
  title: string;
  englishTitle: string;
  intro: string;
  scenarios: CaseScenario[];
  note: string;
  isPlaceholder: boolean;
}

/* ============ 12. FAQ（由服务边界/收费原则/首发边界推导） ============ */

export interface FaqItem {
  id: string;
  /** 主题分类（服务边界 / 收费 / 首发边界 / 服务方式） */
  topic: string;
  question: string;
  answer: string;
  source: string;
}

export interface FaqData {
  title: string;
  englishTitle: string;
  intro: string;
  items: FaqItem[];
  isPlaceholder: boolean;
}

/* ============ 13. 联系方式（全部占位） ============ */

export interface InquiryFormData {
  /** 称谓 */
  nameLabel: string;
  namePlaceholder: string;
  /** 手机号 */
  phoneLabel: string;
  phonePlaceholder: string;
  /** 邮箱（选填） */
  emailLabel: string;
  emailPlaceholder: string;
  submit: string;
  submitting: string;
  success: string;
  error: string;
  /** 前端拦截提示 */
  requiredName: string;
  requiredPhone: string;
  invalidPhone: string;
  invalidEmail: string;
  /** 重复手机号提示，{time} 由前端替换为服务端返回的首次提交时间 */
  duplicate: string;
  /** 无法取得首次提交时间时的兜底文案 */
  duplicateFallback: string;
  /** toast 弹窗关闭按钮的 aria-label(本地化) */
  toastClose: string;
}

export interface InquiryData {
  /** 很感兴趣 / I'm interested */
  title: string;
  englishTitle: string;
  intro: string;
  form: InquiryFormData;
}

export interface ContactChannel {
  label: string;
  /** 显式包含"占位 / TODO"字样 */
  value: string;
  isPlaceholder: true;
  /** 可选图标标识（如 emoji 或图标类名），非占位数据均填 */
  icon?: string;
  /** 可选标题，优先使用 label */
  title?: string;
}

export interface ContactData {
  title: string;
  englishTitle: string;
  intro: string;
  channels: ContactChannel[];
  isPlaceholder: boolean;
  disclaimers: string[];
}
