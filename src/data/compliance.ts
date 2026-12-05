// 合规内容页（About Us / Disclaimer / Privacy Notice）
// 来源：docs/compliance/*.docx（内嵌 Markdown 原文），逐字复制，不改写、不增删。
// 由生成脚本从 docx 精确提取；中英两版互译对应，分别落到 /zh 与 /en 页面。

export type ComplianceBlock =
  | { kind: 'heading'; level: 1 | 2 | 3; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'listItem'; text: string }
  | { kind: 'rule' };

export interface ComplianceDoc {
  title: string;
  blocks: ComplianceBlock[];
}

/* ---------------------------------------------------------------------------
   判别联合的收窄工具
   ComplianceBlock 是判别联合，rule 分隔块没有 text 字段；
   直接对 find() 的结果访问 .text 无法通过 TypeScript 检查（TS2339）。
   统一在这里提供收窄后的类型别名与查找函数，避免各页面重复写窄化判断。
   --------------------------------------------------------------------------- */

/** 带正文的块：heading / paragraph / listItem（rule 分隔块无正文） */
export type ComplianceTextBlock = Extract<ComplianceBlock, { text: string }>;
export type ComplianceHeadingBlock = Extract<ComplianceBlock, { kind: 'heading' }>;
export type ComplianceParagraphBlock = Extract<ComplianceBlock, { kind: 'paragraph' }>;

/** 查找第一个指定层级的标题块 */
export function findHeading(
  doc: ComplianceDoc,
  level: 1 | 2 | 3
): ComplianceHeadingBlock | undefined {
  return doc.blocks.find(
    (b): b is ComplianceHeadingBlock => b.kind === 'heading' && b.level === level
  );
}

/** 查找第一个满足条件的段落块 */
export function findParagraph(
  doc: ComplianceDoc,
  match: (block: ComplianceParagraphBlock) => boolean
): ComplianceParagraphBlock | undefined {
  return doc.blocks.find(
    (b): b is ComplianceParagraphBlock => b.kind === 'paragraph' && match(b)
  );
}

/** 按正文原文查找块（仅带正文的块参与匹配；返回的是 blocks 里的同一对象） */
export function findBlockByText(
  doc: ComplianceDoc,
  text: string
): ComplianceTextBlock | undefined {
  return doc.blocks.find((b): b is ComplianceTextBlock => 'text' in b && b.text === text);
}

export const aboutEn: ComplianceDoc = {
  "title": "About Us",
  "blocks": [
    {
      "kind": "heading",
      "level": 1,
      "text": "About Us"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "Making Cross-Border Healthcare More Reassuring, with Your Family at Heart"
    },
    {
      "kind": "paragraph",
      "text": "**LionCare** is a family medical concierge brand operated by **Brighton Wellness Technologies Pte. Ltd.** We are dedicated to providing professional, personalised and ongoing healthcare coordination and health management support for families with cross-border healthcare needs."
    },
    {
      "kind": "paragraph",
      "text": "When family members live, work or seek medical care across different countries and regions, navigating healthcare systems, organising medical information, coordinating care and making important health decisions can become challenging. We aim to make these journeys easier to navigate through thoughtful service, clear communication and continued support—helping families approach healthcare decisions with greater clarity and confidence."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "A Multinational Team with Diverse Professional Experience"
    },
    {
      "kind": "paragraph",
      "text": "Our team brings together professionals from different countries and regions, with diverse backgrounds and experience across clinical medicine, healthcare management, internet healthcare, marketing, operations and cross-border service coordination. Our core management team has many years of experience in the healthcare industry and in serving families with cross-border healthcare needs."
    },
    {
      "kind": "paragraph",
      "text": "We believe that quality healthcare support requires more than professional knowledge. It also calls for empathy, patience, accountability and effective collaboration. By listening carefully to each family's concerns and understanding their individual circumstances, we strive to connect complex healthcare information with practical needs and actionable next steps."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "Service with Purpose. People at the Centre."
    },
    {
      "kind": "paragraph",
      "text": "A genuine commitment to service is at the heart of what we do."
    },
    {
      "kind": "paragraph",
      "text": "We understand that health concerns often affect not only individuals, but also the families who care for them. That is why we look beyond the completion of an individual task. We care about whether families receive clear information, timely responses and consistent support throughout their journey."
    },
    {
      "kind": "paragraph",
      "text": "Whether assisting with routine health management, coordinating healthcare resources, arranging care or organising information to support important medical decisions, we approach every request with care and responsibility. We strive to understand each family's needs, explore practical solutions and maintain a service experience built on transparency, respect and empathy."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "Connecting Healthcare Resources Across China and Singapore"
    },
    {
      "kind": "paragraph",
      "text": "Through collaborative arrangements with hospitals, specialists and healthcare institutions in China and Singapore, we aim to help families navigate healthcare resources in both countries more effectively."
    },
    {
      "kind": "paragraph",
      "text": "Our services are designed to support families through personalised needs assessments, medical information organisation, care coordination and follow-up. By helping users better understand available options and coordinate relevant services, we seek to reduce information gaps and communication challenges that can arise when navigating healthcare across borders."
    },
    {
      "kind": "paragraph",
      "text": "We aspire to be a trusted healthcare coordination partner—helping families make sense of the process, understand their options and access appropriate professional support when needed."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "Our Mission"
    },
    {
      "kind": "paragraph",
      "text": "To make healthcare resources easier to understand and access, and to help families navigating healthcare across borders move forward with greater clarity, better coordination and peace of mind."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "Our Vision"
    },
    {
      "kind": "paragraph",
      "text": "To become a trusted long-term health management partner for cross-border families, supporting every family's healthcare journey with professionalism, responsibility and compassion."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "Our Commitments"
    },
    {
      "kind": "paragraph",
      "text": "**Professionalism and Accountability:** We approach every service request with care, diligence and respect for professional boundaries."
    },
    {
      "kind": "paragraph",
      "text": "**Listening with Empathy:** We seek to understand each family's circumstances and provide support that reflects their practical needs."
    },
    {
      "kind": "paragraph",
      "text": "**Proactive Coordination:** We work to connect relevant service providers and processes, making communication clearer and coordination smoother."
    },
    {
      "kind": "paragraph",
      "text": "**Transparency and Trust:** We aim to communicate our service scope, processes and limitations clearly, respecting every user's right to make informed choices."
    },
    {
      "kind": "paragraph",
      "text": "**Ongoing Support:** We look beyond individual service interactions and remain attentive to families' evolving health management needs."
    },
    {
      "kind": "paragraph",
      "text": "We believe trust is built through every thoughtful conversation, every timely response and every detail handled with care."
    },
    {
      "kind": "paragraph",
      "text": "**LionCare** — Connecting resources with expertise, responding with care, and supporting every family's healthcare journey."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "Contact Us"
    },
    {
      "kind": "listItem",
      "text": "**Company:** Brighton Wellness Technologies Pte. Ltd."
    },
    {
      "kind": "listItem",
      "text": "**Brand:** LionCare"
    },
    {
      "kind": "listItem",
      "text": "**UEN:** 202647794W"
    },
    {
      "kind": "listItem",
      "text": "**Address:** 808 French Road, #05-155, Kitchener Complex, Singapore 200808"
    },
    {
      "kind": "listItem",
      "text": "**Telephone:** +65 80977064"
    },
    {
      "kind": "listItem",
      "text": "**Website:** https://www.bwell.com.sg"
    }
  ]
};
export const aboutZh: ComplianceDoc = {
  "title": "关于我们",
  "blocks": [
    {
      "kind": "heading",
      "level": 1,
      "text": "关于我们"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "让跨境医疗更安心，让家庭健康更有依靠"
    },
    {
      "kind": "paragraph",
      "text": "**LionCare（狮城医疗管家）** 是 **Brighton Wellness Technologies Pte. Ltd.** 运营的家庭医疗管家品牌，致力于为有跨境生活与医疗需求的家庭提供专业、贴心、持续的医疗协调与健康管理服务。"
    },
    {
      "kind": "paragraph",
      "text": "随着家庭成员在不同国家和地区生活、工作与就医，医疗资源的选择、医疗信息的整理、不同医疗体系之间的衔接，以及重大健康决策，都可能成为家庭需要面对的挑战。我们希望通过专业的服务、清晰的沟通与持续的支持，帮助家庭更从容地应对这些复杂问题，让医疗服务的衔接更顺畅，让每一个重要的健康决定都得到更充分的支持。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "一支跨国协作、经验多元的专业团队"
    },
    {
      "kind": "paragraph",
      "text": "我们的团队由来自不同国家和地区、拥有多元专业背景的专业人士组成，背景涵盖临床医学、医疗管理、互联网医疗、市场营销、运营及跨境服务协调等领域。核心管理团队在医疗健康行业及跨境家庭医疗服务方面拥有多年经验，并将各自的知识、经验与实践能力融入家庭健康服务之中。"
    },
    {
      "kind": "paragraph",
      "text": "我们相信，优质的医疗服务不仅需要专业知识，也需要理解、耐心、责任感与高效协作。面对每个家庭不同的需求，我们注重倾听、认真分析问题，并努力在复杂的医疗信息与实际需求之间建立清晰、可靠的连接。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "以服务为本，以用户需求为中心"
    },
    {
      "kind": "paragraph",
      "text": "服务精神是我们始终坚持的核心理念。"
    },
    {
      "kind": "paragraph",
      "text": "我们理解，健康问题往往不仅关乎个人，也牵动着整个家庭。因此，我们不只关注单次服务是否完成，更重视用户在整个过程中是否获得清晰的信息、及时的回应与持续的支持。"
    },
    {
      "kind": "paragraph",
      "text": "无论是日常健康管理、医疗资源协调、就医安排，还是面对重大疾病时的信息整理与决策支持，我们都希望以认真负责的态度，尽力理解用户的真实需求，积极寻找可行的解决路径，并在服务过程中保持透明、尊重与同理心。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "连接中新资源，支持跨境家庭医疗需求"
    },
    {
      "kind": "paragraph",
      "text": "依托与中国及新加坡多家医院、专科医生及医疗机构的合作安排，我们致力于协助有需要的家庭更好地理解和衔接中国与新加坡的医疗服务资源。"
    },
    {
      "kind": "paragraph",
      "text": "我们希望通过个性化的需求评估、医疗信息整理、就医流程协调与持续跟进，减少家庭在跨境医疗过程中面对的信息差与沟通成本，帮助用户更有准备地了解可选方案，并在需要时获得适当的专业支持。"
    },
    {
      "kind": "paragraph",
      "text": "我们的角色是成为家庭值得信赖的医疗服务协调伙伴，让用户在面对健康问题时，不必独自梳理每一个环节。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "我们的使命"
    },
    {
      "kind": "paragraph",
      "text": "让专业医疗资源更容易被理解和衔接，让跨境家庭在面对健康问题时获得更清晰的方向、更有序的安排与更安心的支持。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "我们的愿景"
    },
    {
      "kind": "paragraph",
      "text": "成为跨境家庭长期信赖的健康管理伙伴，以专业、责任与温度，陪伴每个家庭走好健康管理的每一步。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "我们的承诺"
    },
    {
      "kind": "paragraph",
      "text": "**专业负责：** 尊重专业分工，以严谨、审慎的态度对待每一项服务需求。"
    },
    {
      "kind": "paragraph",
      "text": "**真诚倾听：** 理解每个家庭的独特情况，提供贴合实际需求的服务支持。"
    },
    {
      "kind": "paragraph",
      "text": "**主动协作：** 积极协调相关服务环节，努力让沟通更清晰、流程更顺畅。"
    },
    {
      "kind": "paragraph",
      "text": "**透明可信：** 清楚说明服务范围、流程与相关限制，重视用户的知情权与选择权。"
    },
    {
      "kind": "paragraph",
      "text": "**持续陪伴：** 不局限于一次性的服务接触，而是关注家庭长期健康管理中的实际需要。"
    },
    {
      "kind": "paragraph",
      "text": "我们深知，信任来自每一次认真倾听、每一次及时回应，以及每一个被妥善对待的细节。"
    },
    {
      "kind": "paragraph",
      "text": "**LionCare（狮城医疗管家）**——以专业连接资源，以服务回应需求，以责任守护每个家庭的健康旅程。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "联系我们"
    },
    {
      "kind": "listItem",
      "text": "**公司法定名称：** Brighton Wellness Technologies Pte. Ltd."
    },
    {
      "kind": "listItem",
      "text": "**运营品牌：** LionCare（狮城医疗管家）"
    },
    {
      "kind": "listItem",
      "text": "**公司注册号（UEN）：** 202647794W"
    },
    {
      "kind": "listItem",
      "text": "**注册地址：** 808 French Road, #05-155, Kitchener Complex, Singapore 200808"
    },
    {
      "kind": "listItem",
      "text": "**联系电话：** +65 80977064"
    },
    {
      "kind": "listItem",
      "text": "**官方网站：** https://www.bwell.com.sg"
    }
  ]
};
export const disclaimerEn: ComplianceDoc = {
  "title": "DISCLAIMER",
  "blocks": [
    {
      "kind": "heading",
      "level": 1,
      "text": "DISCLAIMER"
    },
    {
      "kind": "paragraph",
      "text": "Last updated: 4 December 2026"
    },
    {
      "kind": "paragraph",
      "text": "This disclaimer applies to LionCare Family Medical Concierge services, brochures, communications and membership benefits, and supersedes previous similar disclaimers and service-boundary statements. LionCare is a brand/service name operated by Brighton Wellness Technologies Pte. Ltd., with registered address at 808 French Road, #05-155, Kitchener Complex, Singapore 200808; Tel: +65 80977064; UEN: 202647794W."
    },
    {
      "kind": "paragraph",
      "text": "General information; not medical advice. Information in brochures and communications is general in nature and does not constitute diagnosis, treatment advice, or a substitute for a medical consultation. Membership does not create a doctor-patient relationship. All diagnosis and treatment opinions are provided by the relevant licensed doctors or medical institutions."
    },
    {
      "kind": "paragraph",
      "text": "Emergencies. In case of an emergency or life-threatening condition, call 995 in Singapore or your local emergency number immediately and go to the nearest emergency department. Do not rely on LionCare for emergency care."
    },
    {
      "kind": "paragraph",
      "text": "Nature of services. LionCare provides medical management, navigation, coordination and information-support services, and does not directly provide medical treatment. LionCare is not an ordinary medical intermediary, but it does not replace doctors in clinical decision-making."
    },
    {
      "kind": "paragraph",
      "text": "Service boundaries and resource arrangements. “Priority coordination/green-channel arrangement” means prioritised intake and efficient coordination. It does not mean queue-jumping, a fixed appointment time, a designated doctor/bed/test, or guaranteed hospital resources. Actual arrangements are subject to doctors, hospitals, bed availability, tests and clinical priorities."
    },
    {
      "kind": "paragraph",
      "text": "Third-party costs. Third-party medical costs, including consultations, tests, hospital, medication, inpatient and surgical fees, are borne separately by the client. Complex services such as external expert consultation, multidisciplinary consultation (MDT), in-depth medical record review, cross-border treatment, and inpatient/surgical coordination are separately and transparently quoted."
    },
    {
      "kind": "paragraph",
      "text": "Membership fee. The membership fee is not a stored-value card and does not offset medical service fees. It purchases an annual family medical management relationship, navigation access and priority coordination mechanism."
    },
    {
      "kind": "paragraph",
      "text": "Regulated services. For highly regulated services such as assisted reproduction, stem cells and clinical trials, availability is subject to specific qualifications, indications and local laws; no guarantee of availability or specific outcomes is made."
    },
    {
      "kind": "paragraph",
      "text": "Privacy and cross-border data. We process personal data in accordance with Singapore’s Personal Data Protection Act (PDPA). Where cross-border services involve data transfer, we will do so in accordance with applicable law and client consent."
    },
    {
      "kind": "paragraph",
      "text": "Refund. Within 48 hours after signing and payment, if the agreement is terminated and no service has been used, a full refund will be provided, subject to the service agreement."
    },
    {
      "kind": "paragraph",
      "text": "Limitation of liability. To the extent permitted by law, LionCare is not liable for decisions made in reliance on general information. Nothing in this disclaimer excludes or limits liability that cannot be excluded or limited under applicable law."
    },
    {
      "kind": "paragraph",
      "text": "Language. In case of inconsistency between the Chinese and English versions, the English version shall prevail."
    }
  ]
};
export const disclaimerZh: ComplianceDoc = {
  "title": "免责声明",
  "blocks": [
    {
      "kind": "heading",
      "level": 1,
      "text": "免责声明"
    },
    {
      "kind": "paragraph",
      "text": "更新日期：2026年12月4日"
    },
    {
      "kind": "paragraph",
      "text": "本免责声明适用于 LionCare 家庭医疗管家相关服务、手册、沟通材料及会员权益说明，并取代此前同类免责声明与服务边界说明。LionCare 是 Brighton Wellness Technologies Pte. Ltd. 运营的品牌/服务名称。公司注册地址：808 French Road, #05-155, Kitchener Complex, Singapore 200808；联系电话：+65 80977064；UEN：202647794W。"
    },
    {
      "kind": "paragraph",
      "text": "一般信息，不构成医疗建议。 手册及沟通中的信息仅为一般介绍，不构成诊断、治疗建议或替代医生面诊。会员关系不建立医患关系；所有医疗诊断和治疗意见均由相应持牌医生或医疗机构提供。"
    },
    {
      "kind": "paragraph",
      "text": "紧急情况。 如遇急症或危及生命的情况，请立即拨打新加坡995或当地急救电话，并前往最近急诊部门；不要依赖LionCare进行紧急救治。"
    },
    {
      "kind": "paragraph",
      "text": "服务性质。 LionCare提供医疗管理、导航、协调与信息支持服务，不直接提供医疗服务。LionCare不是普通医疗中介，但亦不替代医生进行诊疗决策。"
    },
    {
      "kind": "paragraph",
      "text": "服务边界与资源安排。 “优先协调/绿通安排”指优先受理与高效协调，不等于承诺插队、固定时间就诊、指定医生/床位/检查，或保证医院资源；具体安排受医生、医院、床位、检查及临床优先级等实际条件影响。"
    },
    {
      "kind": "paragraph",
      "text": "第三方费用。 医生问诊、检查、医院、药品、住院及手术等第三方医疗费用由客户另行承担。外部专家会诊、多学科会诊（MDT）、深度病历分析、跨境治疗、住院/手术协调等复杂服务，按项目另行透明报价。"
    },
    {
      "kind": "paragraph",
      "text": "会员费性质。 会员费不是“储值卡”，不抵扣医疗服务费用；购买的是年度家庭医疗管理关系、导航入口与优先协调机制。"
    },
    {
      "kind": "paragraph",
      "text": "监管项目。 辅助生殖、干细胞、临床试验等监管程度较高的项目，一切以具体资质、适应证和当地法规为边界；不保证可提供或达到特定结果。"
    },
    {
      "kind": "paragraph",
      "text": "隐私与跨境数据。 我们按新加坡《个人数据保护法》（PDPA）处理个人信息；跨境服务涉及数据传输时，将依适用法律和客户同意进行。"
    },
    {
      "kind": "paragraph",
      "text": "退款。 签约付款后48小时内，如申请终止协议且未使用任何服务，可全额退款；具体以服务协议为准。"
    },
    {
      "kind": "paragraph",
      "text": "责任限制。 在法律允许范围内，LionCare不对依赖一般信息作出的决定承担责任；本免责声明不排除或限制依法不可排除或限制的责任。"
    },
    {
      "kind": "paragraph",
      "text": "语言。 中英文版本不一致时，以英文版为准。"
    }
  ]
};
export const privacyEn: ComplianceDoc = {
  "title": "Privacy Notice",
  "blocks": [
    {
      "kind": "heading",
      "level": 1,
      "text": "Privacy Notice"
    },
    {
      "kind": "paragraph",
      "text": "**Last Updated: 4 December 2026**"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "1. About This Privacy Notice"
    },
    {
      "kind": "paragraph",
      "text": "This Privacy Notice is issued by **Brighton Wellness Technologies Pte. Ltd.**, operating the brand **“LionCare”** (“we”, “us”, or “our”), and explains how we collect, use, store, disclose, and protect personal data relating to you when you visit our website, use our services, contact us, or otherwise interact with us. It also describes the rights you may have under applicable data protection laws."
    },
    {
      "kind": "paragraph",
      "text": "This Privacy Notice applies when you:"
    },
    {
      "kind": "listItem",
      "text": "Visit or browse our website;"
    },
    {
      "kind": "listItem",
      "text": "Contact us by telephone, email, instant messaging, social media, or other communication channels;"
    },
    {
      "kind": "listItem",
      "text": "Submit an inquiry form, service request, or other information;"
    },
    {
      "kind": "listItem",
      "text": "Register for, purchase, or use our membership or family healthcare management services;"
    },
    {
      "kind": "listItem",
      "text": "Communicate with our customer support team, healthcare coordinators, or other personnel;"
    },
    {
      "kind": "listItem",
      "text": "Provide us with health information, medical records, or related documents concerning yourself or your family members;"
    },
    {
      "kind": "listItem",
      "text": "Attend events organized or supported by us;"
    },
    {
      "kind": "listItem",
      "text": "Use our digital platforms, online tools, or AI-assisted features, where available;"
    },
    {
      "kind": "listItem",
      "text": "Otherwise communicate or conduct business with us."
    },
    {
      "kind": "paragraph",
      "text": "Our website, platforms, and related services are collectively referred to as the “Services”."
    },
    {
      "kind": "paragraph",
      "text": "Please read this Privacy Notice carefully before using our Services or providing us with personal data."
    },
    {
      "kind": "paragraph",
      "text": "**Important Notes:**"
    },
    {
      "kind": "listItem",
      "text": "This Privacy Notice should be read together with any applicable service agreements, membership terms, specific authorizations, and other relevant documents."
    },
    {
      "kind": "listItem",
      "text": "Some Services may involve health information or other sensitive personal data. Where required by applicable law, we will explain the relevant purposes, methods, and necessity of processing and obtain the required separate consent or other lawful authorization."
    },
    {
      "kind": "listItem",
      "text": "Where we engage third parties to process personal data or share information with healthcare institutions, doctors, technology providers, or other partners, we will take appropriate measures in accordance with applicable law and the relevant arrangements."
    },
    {
      "kind": "listItem",
      "text": "This Privacy Notice does not replace the privacy notices or policies of healthcare institutions, doctors, or other independent third-party service providers."
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "2. About Us and Contact Information"
    },
    {
      "kind": "paragraph",
      "text": "In this Privacy Notice, “we”, “us”, “our”, or **“LionCare”** refers to **Brighton Wellness Technologies Pte. Ltd.**, the legal entity that operates the relevant website or Services and is responsible for the processing of personal data under applicable law."
    },
    {
      "kind": "listItem",
      "text": "**Full Legal Company Name:** Brighton Wellness Technologies Pte. Ltd."
    },
    {
      "kind": "listItem",
      "text": "**Operating Brand:** LionCare"
    },
    {
      "kind": "listItem",
      "text": "**Company Registration No. (UEN):** 202647794W"
    },
    {
      "kind": "listItem",
      "text": "**Registered Address:** 808 French Road, #05-155, Kitchener Complex, Singapore 200808"
    },
    {
      "kind": "listItem",
      "text": "**Telephone:** +65 80977064"
    },
    {
      "kind": "listItem",
      "text": "**Official Website:** https://www.bwell.com.sg"
    },
    {
      "kind": "paragraph",
      "text": "If you have any questions about this Privacy Notice or our processing of personal data, or wish to exercise your privacy rights, please contact us using the details above."
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "3. What Personal Data Do We Collect?"
    },
    {
      "kind": "paragraph",
      "text": "Depending on the Services you use, how you interact with us, and applicable law, we may collect and process the following categories of personal data."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "3.1 Identity and Contact Information"
    },
    {
      "kind": "paragraph",
      "text": "This may include your name, telephone number, email address, mailing address, country or region, language preferences, and, where necessary to provide the Services, information used to verify your identity or family relationship."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "3.2 Family and Membership Information"
    },
    {
      "kind": "paragraph",
      "text": "This may include membership numbers, membership status and duration, service purchase and usage records, family member information, family relationships, service requests, and other information necessary to provide family healthcare management services."
    },
    {
      "kind": "paragraph",
      "text": "If you provide information about a family member, you should ensure that you are authorized to provide that information and obtain any authorization required under applicable law."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "3.3 Medical and Health Information"
    },
    {
      "kind": "paragraph",
      "text": "When providing family healthcare management, healthcare coordination, health management, or related Services, we may collect, to the extent necessary:"
    },
    {
      "kind": "listItem",
      "text": "Medical history and current health conditions;"
    },
    {
      "kind": "listItem",
      "text": "Consultation records, diagnoses, and treatment records;"
    },
    {
      "kind": "listItem",
      "text": "Medical examination reports, laboratory results, imaging materials, and medical documents;"
    },
    {
      "kind": "listItem",
      "text": "Medication information, allergies, and vaccination records;"
    },
    {
      "kind": "listItem",
      "text": "Professional opinions issued by doctors or healthcare institutions;"
    },
    {
      "kind": "listItem",
      "text": "Healthcare needs, appointment arrangements, follow-up records, and rehabilitation-related information;"
    },
    {
      "kind": "listItem",
      "text": "Other health information necessary to coordinate the requested Services."
    },
    {
      "kind": "paragraph",
      "text": "Medical and health information may constitute sensitive personal data under applicable law. We will process such information only where lawful, proper, necessary, and relevant to the purposes of the Services, and will comply with applicable notice, authorization, and protection requirements."
    },
    {
      "kind": "paragraph",
      "text": "Please provide only information that is relevant and necessary for the Services you request."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "3.4 Communications and Interaction Information"
    },
    {
      "kind": "paragraph",
      "text": "This may include information you provide when communicating with us by telephone, email, instant messaging, online forms, or other channels, such as inquiries, customer service records, service feedback, complaints, files, and other communication records."
    },
    {
      "kind": "paragraph",
      "text": "Where permitted by applicable law and subject to any required notice and authorization, we may record or retain certain communications to respond to service requests, improve service quality, and protect our legitimate rights and interests."
    },
    {
      "kind": "paragraph",
      "text": "If telephone calls, meetings, video sessions, or communications are recorded or transcribed, we will provide prior notice and obtain any required consent where applicable law requires us to do so."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "3.5 Device, Technical, and Usage Information"
    },
    {
      "kind": "paragraph",
      "text": "When you visit our website or use online Services, we may automatically collect certain technical information, including:"
    },
    {
      "kind": "listItem",
      "text": "IP address;"
    },
    {
      "kind": "listItem",
      "text": "Device type and operating system;"
    },
    {
      "kind": "listItem",
      "text": "Browser type and version;"
    },
    {
      "kind": "listItem",
      "text": "Access times, pages visited, and page interaction records;"
    },
    {
      "kind": "listItem",
      "text": "Referring pages and navigation paths;"
    },
    {
      "kind": "listItem",
      "text": "System logs, error logs, and security incident records;"
    },
    {
      "kind": "listItem",
      "text": "Other technical information necessary to operate and secure our systems."
    },
    {
      "kind": "paragraph",
      "text": "This information may be used to operate and maintain our website, protect system security, troubleshoot technical issues, and improve our Services."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "3.6 Transaction and Payment Information"
    },
    {
      "kind": "paragraph",
      "text": "When you purchase a membership or other Services, we may process:"
    },
    {
      "kind": "listItem",
      "text": "Membership or service items purchased;"
    },
    {
      "kind": "listItem",
      "text": "Order numbers and transaction records;"
    },
    {
      "kind": "listItem",
      "text": "Order amounts, payment status, and refund records;"
    },
    {
      "kind": "listItem",
      "text": "Billing information and payment receipts;"
    },
    {
      "kind": "listItem",
      "text": "Information required for accounting, auditing, or legal compliance."
    },
    {
      "kind": "paragraph",
      "text": "Where payments are processed by third-party payment service providers, we may receive transaction status and other information necessary to complete the transaction."
    },
    {
      "kind": "paragraph",
      "text": "Unless otherwise expressly stated, we do not intend to collect or store full bank card details or other payment credentials that are not necessary to complete a payment. The actual processing of payment information depends on the payment provider and the technical arrangements used."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "3.7 Cookies and Similar Technologies"
    },
    {
      "kind": "paragraph",
      "text": "We may use cookies or similar technologies to support essential website functions, remember user preferences, analyze website traffic, and improve user experience."
    },
    {
      "kind": "paragraph",
      "text": "Where required by applicable law, we will provide appropriate notice and choice or consent mechanisms for non-essential analytics or marketing cookies, based on the technologies actually used."
    },
    {
      "kind": "paragraph",
      "text": "You may manage or delete cookies through your browser settings, although certain settings may affect website functionality."
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "4. How Do We Collect Personal Data?"
    },
    {
      "kind": "paragraph",
      "text": "We may collect personal data through the following methods:"
    },
    {
      "kind": "listItem",
      "text": "Directly from you, such as when you submit a form, register for membership, purchase Services, provide medical documents, or contact customer support;"
    },
    {
      "kind": "listItem",
      "text": "Automatically through our systems when you use our website, platforms, or other Services;"
    },
    {
      "kind": "listItem",
      "text": "From family members, representatives, or other authorized persons, where they are authorized to provide the information;"
    },
    {
      "kind": "listItem",
      "text": "From healthcare institutions, doctors, service providers, or other third parties, where necessary to provide the Services and permitted by applicable law;"
    },
    {
      "kind": "listItem",
      "text": "From publicly available sources where lawful;"
    },
    {
      "kind": "listItem",
      "text": "Through other methods permitted by applicable law."
    },
    {
      "kind": "paragraph",
      "text": "Where personal data is obtained from third parties, we will fulfill any applicable notice, authorization, or other compliance obligations."
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "5. Why Do We Process Personal Data?"
    },
    {
      "kind": "paragraph",
      "text": "We may process personal data for the following purposes."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "5.1 Providing Membership and Family Healthcare Management Services"
    },
    {
      "kind": "paragraph",
      "text": "To establish and maintain membership records, family profiles, service records, and customer contact information; understand your service needs; coordinate healthcare services; arrange appointments; track service progress; respond to inquiries; and fulfill our service obligations to you."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "5.2 Medical Document Organization and Service Coordination"
    },
    {
      "kind": "paragraph",
      "text": "Subject to the required authorization and applicable law, we may organize medical documents you provide, summarize relevant information, assist with arranging medical consultations, coordinate healthcare resources, and follow up on service processes."
    },
    {
      "kind": "paragraph",
      "text": "Our document organization and coordination services are not intended to replace a doctor’s diagnosis or treatment decisions."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "5.3 Customer Support and Communications"
    },
    {
      "kind": "paragraph",
      "text": "To handle inquiries, appointments, complaints, feedback, service notifications, membership renewal reminders, and other communications relating to the Services you use."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "5.4 Transactions and Financial Administration"
    },
    {
      "kind": "paragraph",
      "text": "To process orders, confirm payments, manage refunds, reconcile accounts, provide transaction records, and comply with applicable accounting, tax, and other legal obligations."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "5.5 Service Improvement and System Maintenance"
    },
    {
      "kind": "paragraph",
      "text": "To analyze Service usage, troubleshoot technical issues, improve website and digital platform functionality, optimize customer service processes, and assess service quality."
    },
    {
      "kind": "paragraph",
      "text": "Where required by applicable law, we will anonymize relevant data or take other appropriate measures to reduce the risk of identifying individuals."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "5.6 Information Security and Risk Management"
    },
    {
      "kind": "paragraph",
      "text": "To identify and prevent unauthorized access, fraud, cyberattacks, data breaches, and other security risks, and to maintain the security of our systems and business operations."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "5.7 Marketing and Event Communications"
    },
    {
      "kind": "paragraph",
      "text": "Where permitted by applicable law and with any required consent, we may send you information about our Services, events, health education content, product updates, or other promotional materials."
    },
    {
      "kind": "paragraph",
      "text": "You may unsubscribe from marketing communications using the methods we provide. Unsubscribing will not affect essential communications necessary to provide existing Services or comply with legal obligations."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "5.8 Legal and Regulatory Compliance"
    },
    {
      "kind": "paragraph",
      "text": "To comply with applicable laws, regulations, regulatory requirements, court orders, or other legally binding requests, and to establish, exercise, or defend legal claims."
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "6. Legal Bases for Processing Personal Data"
    },
    {
      "kind": "paragraph",
      "text": "We will process personal data on a lawful basis permitted under applicable law. Depending on the circumstances, this may include:"
    },
    {
      "kind": "listItem",
      "text": "Processing necessary to provide Services, perform a contract, or respond to your service request;"
    },
    {
      "kind": "listItem",
      "text": "Processing necessary to comply with applicable legal or regulatory obligations;"
    },
    {
      "kind": "listItem",
      "text": "Processing necessary for legitimate and reasonable business purposes where permitted by applicable law;"
    },
    {
      "kind": "listItem",
      "text": "Processing based on your valid consent or authorization;"
    },
    {
      "kind": "listItem",
      "text": "Other lawful bases provided under applicable law."
    },
    {
      "kind": "paragraph",
      "text": "For sensitive personal data, including medical and health information, we will apply enhanced safeguards and obtain separate consent or other specific authorization where required by applicable law."
    },
    {
      "kind": "paragraph",
      "text": "You may withdraw your consent to the extent permitted by applicable law. Withdrawal will not affect the lawfulness of processing carried out before withdrawal, but it may affect our ability to continue providing certain Services that rely on the relevant information."
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "7. Who May Receive Your Personal Data?"
    },
    {
      "kind": "paragraph",
      "text": "We do not sell your personal data without a lawful basis. Depending on the Services required and applicable law, we may disclose necessary personal data to the following categories of recipients."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "7.1 Our Personnel and Affiliates"
    },
    {
      "kind": "paragraph",
      "text": "We may provide necessary information to personnel who have a business need and appropriate authorization to handle your inquiries, membership administration, and service coordination."
    },
    {
      "kind": "paragraph",
      "text": "Where information is shared between affiliated entities, we will comply with applicable legal requirements and the relevant business arrangements."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "7.2 Healthcare Institutions, Doctors, and Healthcare Providers"
    },
    {
      "kind": "paragraph",
      "text": "Where you request the relevant Services and the necessary authorization has been obtained, we may provide relevant medical documents and contact information to healthcare institutions, doctors, specialists, or other healthcare providers to support appointment arrangements, medical consultations, or related service coordination."
    },
    {
      "kind": "paragraph",
      "text": "The actual recipients, scope of information, and processing arrangements will depend on the specific Services and applicable law."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "7.3 Technology and Business Service Providers"
    },
    {
      "kind": "paragraph",
      "text": "These may include providers of website hosting, cloud storage, system maintenance, customer service tools, communications, payment processing, data security, and other business support services."
    },
    {
      "kind": "paragraph",
      "text": "We will limit the information provided to what is necessary for the relevant services and, where required by applicable law, impose appropriate contractual or other safeguards on such providers."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "7.4 Professional Advisers and Service Partners"
    },
    {
      "kind": "paragraph",
      "text": "Where necessary, we may share relevant information with lawyers, accountants, auditors, insurance service providers, or other professional partners to handle specific service, compliance, financial, or dispute-related matters."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "7.5 Government and Regulatory Authorities"
    },
    {
      "kind": "paragraph",
      "text": "We may disclose personal data to relevant government authorities, courts, regulators, or law enforcement agencies where required by law, lawful process, or other legally binding obligations."
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "7.6 Business Reorganization or Asset Transfers"
    },
    {
      "kind": "paragraph",
      "text": "If we undergo a merger, restructuring, financing, asset transfer, or similar transaction, personal data may be transferred as part of the relevant business. Where required by applicable law, we will take necessary steps to notify affected individuals and ensure continued protection of personal data."
    },
    {
      "kind": "paragraph",
      "text": "We will restrict the sharing of personal data as necessary and, where required by applicable law, provide notice or obtain the relevant authorization."
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "8. Cross-Border Transfers and Overseas Processing"
    },
    {
      "kind": "paragraph",
      "text": "Because our Services may involve China, Singapore, and other countries or regions, your personal data may need to be transferred, accessed, or processed across different jurisdictions."
    },
    {
      "kind": "paragraph",
      "text": "Where cross-border transfers occur, we will assess applicable legal requirements and implement necessary compliance measures, technical safeguards, and contractual protections."
    },
    {
      "kind": "paragraph",
      "text": "For sensitive personal data, including medical and health information, we will pay particular attention to the purpose and necessity of the transfer, the recipient, the scope of information, and the security arrangements."
    },
    {
      "kind": "paragraph",
      "text": "Where required by applicable law, we will inform you of relevant cross-border transfer arrangements and obtain any necessary consent or complete other required procedures."
    },
    {
      "kind": "paragraph",
      "text": "Data protection laws may differ between countries and regions. We will comply with applicable legal requirements and will not treat this Privacy Notice alone as automatic authorization for cross-border transfers."
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "9. How Long Do We Retain Personal Data?"
    },
    {
      "kind": "paragraph",
      "text": "We retain personal data only for as long as necessary to fulfill the purposes described in this Privacy Notice, unless a longer retention period is required or permitted by applicable law."
    },
    {
      "kind": "paragraph",
      "text": "Retention periods may depend on:"
    },
    {
      "kind": "listItem",
      "text": "The nature and duration of our service relationship and contractual obligations;"
    },
    {
      "kind": "listItem",
      "text": "The time needed to provide and complete the relevant Services;"
    },
    {
      "kind": "listItem",
      "text": "The need to coordinate healthcare services and conduct follow-up;"
    },
    {
      "kind": "listItem",
      "text": "Applicable accounting, tax, and other statutory retention requirements;"
    },
    {
      "kind": "listItem",
      "text": "The need to handle complaints, disputes, or protect legal rights;"
    },
    {
      "kind": "listItem",
      "text": "Reasonable information security and risk management needs."
    },
    {
      "kind": "paragraph",
      "text": "When personal data is no longer required for the relevant purposes, we will delete it, anonymize it, or otherwise handle it lawfully in accordance with applicable law."
    },
    {
      "kind": "paragraph",
      "text": "Due to technical limitations, backups, or legal requirements, some information may not be immediately removed from all backup systems. Such information will be handled in accordance with our applicable data retention and security procedures."
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "10. How Do We Protect Personal Data?"
    },
    {
      "kind": "paragraph",
      "text": "We implement technical and organizational measures appropriate to the nature of the information, the risks of processing, and applicable legal requirements to protect personal data against unauthorized access, disclosure, loss, alteration, or misuse."
    },
    {
      "kind": "paragraph",
      "text": "Such measures may include:"
    },
    {
      "kind": "listItem",
      "text": "Restricting access to personal data;"
    },
    {
      "kind": "listItem",
      "text": "Implementing authentication and access control measures;"
    },
    {
      "kind": "listItem",
      "text": "Using appropriate encryption or secure transmission technologies;"
    },
    {
      "kind": "listItem",
      "text": "Maintaining system logs and monitoring unusual activity;"
    },
    {
      "kind": "listItem",
      "text": "Providing relevant confidentiality and security training to personnel;"
    },
    {
      "kind": "listItem",
      "text": "Appropriately managing technology service providers;"
    },
    {
      "kind": "listItem",
      "text": "Maintaining data backups, recovery procedures, and security incident response processes."
    },
    {
      "kind": "paragraph",
      "text": "Although we take reasonable security measures, transmission over the internet and electronic storage cannot be guaranteed to be completely secure. If a personal data security incident occurs that requires notification under applicable law, we will comply with the relevant notification, reporting, and remediation obligations."
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "11. AI and Automated Processing"
    },
    {
      "kind": "paragraph",
      "text": "We may use artificial intelligence (AI) tools or automated systems to support customer service, document organization, content generation, or internal operational improvements."
    },
    {
      "kind": "paragraph",
      "text": "Depending on the specific features and actual use, such processing may include:"
    },
    {
      "kind": "listItem",
      "text": "Assisting with the organization of information you submit;"
    },
    {
      "kind": "listItem",
      "text": "Generating summaries, service records, or communication summaries;"
    },
    {
      "kind": "listItem",
      "text": "Assisting with customer inquiries;"
    },
    {
      "kind": "listItem",
      "text": "Supporting the creation of health education or general informational content;"
    },
    {
      "kind": "listItem",
      "text": "Improving service workflows and internal operational efficiency."
    },
    {
      "kind": "paragraph",
      "text": "AI-generated content may be incomplete, inaccurate, or unsuitable for individual circumstances. Unless appropriately reviewed and confirmed by qualified professionals, AI-generated content should not be treated as a medical diagnosis, treatment recommendation, or other professional conclusion."
    },
    {
      "kind": "paragraph",
      "text": "We will assess whether personal data may be submitted to AI service providers based on the processing purpose, sensitivity of the data, and applicable law, and will implement appropriate safeguards."
    },
    {
      "kind": "paragraph",
      "text": "Without appropriate authorization or a lawful basis, we will not arbitrarily use identifiable medical or health information for public content generation, marketing materials, or training activities unrelated to the original service purpose."
    },
    {
      "kind": "paragraph",
      "text": "Where applicable law requires additional notice or consent for particular AI processing activities, we will comply with those requirements."
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "12. Your Personal Data Rights"
    },
    {
      "kind": "paragraph",
      "text": "Depending on your location and applicable law, you may have the right to:"
    },
    {
      "kind": "listItem",
      "text": "Understand how we collect and use your personal data;"
    },
    {
      "kind": "listItem",
      "text": "Request access to or a copy of your personal data;"
    },
    {
      "kind": "listItem",
      "text": "Request correction or completion of inaccurate or incomplete information;"
    },
    {
      "kind": "listItem",
      "text": "Request deletion of personal data where permitted by applicable law;"
    },
    {
      "kind": "listItem",
      "text": "Request restriction of or object to certain processing activities;"
    },
    {
      "kind": "listItem",
      "text": "Withdraw consent where applicable;"
    },
    {
      "kind": "listItem",
      "text": "Request portability or transfer of personal data where provided by applicable law and technically feasible;"
    },
    {
      "kind": "listItem",
      "text": "Opt out of direct marketing communications;"
    },
    {
      "kind": "listItem",
      "text": "Submit a complaint or inquiry to us;"
    },
    {
      "kind": "listItem",
      "text": "Submit a complaint to a competent data protection authority."
    },
    {
      "kind": "paragraph",
      "text": "These rights may be subject to conditions, exceptions, and limitations under applicable law."
    },
    {
      "kind": "paragraph",
      "text": "To exercise your rights, please contact us using the contact details set out in Section 16 of this Privacy Notice."
    },
    {
      "kind": "paragraph",
      "text": "To protect your information, we may need to verify your identity or confirm that you are authorized to act on behalf of the relevant individual before processing your request."
    },
    {
      "kind": "paragraph",
      "text": "We will respond within the time limits required by applicable law. Where we are legally required or otherwise permitted to retain certain information, or where another lawful reason applies, we may not be able to fully comply with a request and will explain the reasons where appropriate."
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "13. Children’s Personal Data"
    },
    {
      "kind": "paragraph",
      "text": "Our Services may involve healthcare management for family members, including children. Where children’s personal data is involved, we will implement appropriate safeguards in accordance with applicable law."
    },
    {
      "kind": "paragraph",
      "text": "When processing children’s personal data, particularly sensitive information such as medical and health information, we will obtain any necessary authorization or consent from a parent or legal guardian and apply appropriate protective measures as required by applicable law."
    },
    {
      "kind": "paragraph",
      "text": "If you believe that we have collected or processed a child’s personal data in a manner that does not comply with applicable law, please contact us using the details in this Privacy Notice."
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "14. Third-Party Websites and Services"
    },
    {
      "kind": "paragraph",
      "text": "Our website or digital platforms may contain links to third-party websites, social media platforms, payment tools, or other services."
    },
    {
      "kind": "paragraph",
      "text": "Third-party services may have their own privacy notices and personal data processing practices. We do not have complete control over their processing activities. Before using such services, you should review their applicable privacy policies and terms."
    },
    {
      "kind": "paragraph",
      "text": "This Privacy Notice does not apply to independently operated third-party websites or services that are not controlled by us."
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "15. Updates to This Privacy Notice"
    },
    {
      "kind": "paragraph",
      "text": "We may revise this Privacy Notice from time to time to reflect changes in our business, technology, or applicable law."
    },
    {
      "kind": "paragraph",
      "text": "Updated versions will be published on our website and, where required by applicable law, communicated to you through appropriate means."
    },
    {
      "kind": "paragraph",
      "text": "Where changes require your consent under applicable law, we will follow the relevant procedures."
    },
    {
      "kind": "paragraph",
      "text": "The latest version published on our website will apply."
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "16. Contact Us"
    },
    {
      "kind": "paragraph",
      "text": "If you have any questions, requests, or complaints concerning this Privacy Notice, our collection and use of personal data, or the exercise of your privacy rights, please contact us at:"
    },
    {
      "kind": "listItem",
      "text": "**Full Legal Company Name:** Brighton Wellness Technologies Pte. Ltd."
    },
    {
      "kind": "listItem",
      "text": "**Operating Brand:** LionCare"
    },
    {
      "kind": "listItem",
      "text": "**Company Registration No. (UEN):** 202647794W"
    },
    {
      "kind": "listItem",
      "text": "**Registered Address:** 808 French Road, #05-155, Kitchener Complex, Singapore 200808"
    },
    {
      "kind": "listItem",
      "text": "**Telephone:** +65 80977064"
    },
    {
      "kind": "listItem",
      "text": "**Official Website:** https://www.bwell.com.sg"
    },
    {
      "kind": "paragraph",
      "text": "**Last Updated: 4 December 2026**"
    }
  ]
};
export const privacyZh: ComplianceDoc = {
  "title": "隐私声明",
  "blocks": [
    {
      "kind": "heading",
      "level": 1,
      "text": "隐私声明"
    },
    {
      "kind": "paragraph",
      "text": "**最后更新日期：2026年12月4日**"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "1. 关于本隐私声明"
    },
    {
      "kind": "paragraph",
      "text": "本隐私声明由 **Brighton Wellness Technologies Pte. Ltd.**（运营品牌 **“LionCare / 狮城医疗管家”**，以下简称“我们”）制定，旨在说明当您访问我们的网站、使用我们的服务、联系我们或与我们进行其他互动时，我们如何收集、使用、存储、披露和保护与您有关的个人信息，以及您依法享有的相关权利。"
    },
    {
      "kind": "paragraph",
      "text": "本隐私声明适用于您在以下情形中与我们进行的互动："
    },
    {
      "kind": "listItem",
      "text": "访问或浏览我们的网站；"
    },
    {
      "kind": "listItem",
      "text": "通过电话、电子邮件、即时通讯工具、社交媒体或其他渠道联系我们；"
    },
    {
      "kind": "listItem",
      "text": "提交咨询表单、服务申请或其他信息；"
    },
    {
      "kind": "listItem",
      "text": "注册、购买或使用我们的会员及家庭医疗管理服务；"
    },
    {
      "kind": "listItem",
      "text": "与我们的客服、医疗协调人员或其他工作人员沟通；"
    },
    {
      "kind": "listItem",
      "text": "向我们提供本人或家庭成员的健康资料、医疗记录或相关文件；"
    },
    {
      "kind": "listItem",
      "text": "参加我们组织或参与的活动；"
    },
    {
      "kind": "listItem",
      "text": "使用我们提供的数字平台、在线工具或AI辅助功能（如适用）；"
    },
    {
      "kind": "listItem",
      "text": "以其他方式与我们进行沟通或业务往来。"
    },
    {
      "kind": "paragraph",
      "text": "上述网站、平台及相关服务以下统称为“服务”。"
    },
    {
      "kind": "paragraph",
      "text": "请在使用我们的服务或向我们提供个人信息之前，仔细阅读本隐私声明。"
    },
    {
      "kind": "paragraph",
      "text": "**重要说明：**"
    },
    {
      "kind": "listItem",
      "text": "本隐私声明应与适用的服务协议、会员条款、相关专项授权及其他适用文件一并阅读。"
    },
    {
      "kind": "listItem",
      "text": "部分服务可能涉及医疗健康信息等敏感个人信息。我们将在适用法律要求的情况下，向您说明相关处理目的、处理方式及必要性，并取得所需的单独同意或其他合法授权。"
    },
    {
      "kind": "listItem",
      "text": "如果我们委托第三方处理个人信息，或与医疗机构、医生、技术服务商及其他合作方共享相关信息，我们将根据适用法律及具体合作安排采取相应措施。"
    },
    {
      "kind": "listItem",
      "text": "本隐私声明不取代医疗机构、医生或其他独立第三方服务提供者各自的隐私声明及相关政策。"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "2. 关于我们及联系方式"
    },
    {
      "kind": "paragraph",
      "text": "本隐私声明中的“我们”“本公司”或 **“LionCare（狮城医疗管家）”**，是指实际负责提供相关网站或服务、并依法承担个人信息处理责任的 **Brighton Wellness Technologies Pte. Ltd.**"
    },
    {
      "kind": "listItem",
      "text": "**公司法定名称：** Brighton Wellness Technologies Pte. Ltd."
    },
    {
      "kind": "listItem",
      "text": "**运营品牌：** LionCare（狮城医疗管家）"
    },
    {
      "kind": "listItem",
      "text": "**公司注册号（UEN）：** 202647794W"
    },
    {
      "kind": "listItem",
      "text": "**注册地址：** 808 French Road, #05-155, Kitchener Complex, Singapore 200808"
    },
    {
      "kind": "listItem",
      "text": "**联系电话：** +65 80977064"
    },
    {
      "kind": "listItem",
      "text": "**官方网站：** https://www.bwell.com.sg"
    },
    {
      "kind": "paragraph",
      "text": "如您对本隐私声明或我们处理个人信息的方式有任何疑问，或希望行使您的个人信息相关权利，请通过上述联系方式与我们联系。"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "3. 我们收集哪些个人信息"
    },
    {
      "kind": "paragraph",
      "text": "根据您使用的服务、与我们的互动方式以及适用法律，我们可能收集和处理以下类别的个人信息。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "3.1 身份及联系信息"
    },
    {
      "kind": "paragraph",
      "text": "包括但不限于姓名、联系电话、电子邮件地址、通讯地址、所在国家或地区、语言偏好，以及在提供服务所必需的情况下用于确认身份或家庭关系的信息。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "3.2 家庭及会员信息"
    },
    {
      "kind": "paragraph",
      "text": "包括会员编号、会员状态、会员期限、服务购买及使用记录、家庭成员信息、家庭关系、服务申请记录，以及为提供家庭医疗管理服务所需的其他相关信息。"
    },
    {
      "kind": "paragraph",
      "text": "如果您代表家庭成员向我们提供信息，您应确保自己有权提供该等信息，并在适用法律要求时取得相关家庭成员的必要授权。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "3.3 医疗及健康信息"
    },
    {
      "kind": "paragraph",
      "text": "在提供家庭医疗管理、医疗协调、健康管理或相关服务时，我们可能在必要范围内收集："
    },
    {
      "kind": "listItem",
      "text": "既往病史及现有健康状况；"
    },
    {
      "kind": "listItem",
      "text": "就诊记录、诊断信息及治疗记录；"
    },
    {
      "kind": "listItem",
      "text": "检查报告、化验结果、影像资料及医疗文件；"
    },
    {
      "kind": "listItem",
      "text": "用药情况、过敏史及疫苗接种信息；"
    },
    {
      "kind": "listItem",
      "text": "医生或医疗机构出具的专业意见；"
    },
    {
      "kind": "listItem",
      "text": "就医需求、预约安排、随访记录及康复相关信息；"
    },
    {
      "kind": "listItem",
      "text": "为协调医疗服务所需的其他健康信息。"
    },
    {
      "kind": "paragraph",
      "text": "医疗健康信息可能属于适用法律规定的敏感个人信息。我们仅应在合法、正当、必要且与服务目的相关的范围内处理此类信息，并根据适用法律履行告知、授权及保护义务。"
    },
    {
      "kind": "paragraph",
      "text": "请仅向我们提供与所请求服务相关且必要的信息。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "3.4 沟通及互动信息"
    },
    {
      "kind": "paragraph",
      "text": "包括您通过电话、电子邮件、即时通讯工具、在线表单或其他渠道与我们沟通时提供的信息，例如咨询内容、客服记录、服务反馈、投诉、文件及其他沟通记录。"
    },
    {
      "kind": "paragraph",
      "text": "在适用法律允许且已履行必要告知和授权程序的情况下，我们可能对部分沟通内容进行记录或保存，以便处理服务请求、改善服务质量及维护合法权益。"
    },
    {
      "kind": "paragraph",
      "text": "如涉及电话录音、会议录音、视频录制或转录，我们将在适用法律要求时事先告知并取得必要同意。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "3.5 设备、技术及使用信息"
    },
    {
      "kind": "paragraph",
      "text": "当您访问我们的网站或使用在线服务时，我们可能自动收集部分技术信息，包括："
    },
    {
      "kind": "listItem",
      "text": "IP 地址；"
    },
    {
      "kind": "listItem",
      "text": "设备类型及操作系统；"
    },
    {
      "kind": "listItem",
      "text": "浏览器类型及版本；"
    },
    {
      "kind": "listItem",
      "text": "访问时间、访问页面及页面操作记录；"
    },
    {
      "kind": "listItem",
      "text": "来源页面及访问路径；"
    },
    {
      "kind": "listItem",
      "text": "系统日志、错误日志及安全事件记录；"
    },
    {
      "kind": "listItem",
      "text": "为保障系统运行和安全所需的其他技术信息。"
    },
    {
      "kind": "paragraph",
      "text": "上述信息可能用于网站运行、系统维护、安全防护、故障排查及服务优化。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "3.6 交易及支付信息"
    },
    {
      "kind": "paragraph",
      "text": "当您购买会员或其他服务时，我们可能处理："
    },
    {
      "kind": "listItem",
      "text": "购买的会员或服务项目；"
    },
    {
      "kind": "listItem",
      "text": "订单编号及交易记录；"
    },
    {
      "kind": "listItem",
      "text": "订单金额、付款状态及退款记录；"
    },
    {
      "kind": "listItem",
      "text": "账单信息及付款凭证；"
    },
    {
      "kind": "listItem",
      "text": "与财务管理、审计或法律义务有关的信息。"
    },
    {
      "kind": "paragraph",
      "text": "如付款由第三方支付服务商处理，我们可能接收完成交易所必需的交易状态及相关信息。"
    },
    {
      "kind": "paragraph",
      "text": "除非另有明确说明，我们不应收集或存储完成支付并非必要的完整银行卡信息或支付凭证。具体支付信息的处理方式应以实际支付服务商的政策及技术安排为准。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "3.7 Cookie 及类似技术"
    },
    {
      "kind": "paragraph",
      "text": "我们可能使用Cookie或类似技术，以维持网站基本功能、记住用户偏好、分析网站访问情况及改善用户体验。"
    },
    {
      "kind": "paragraph",
      "text": "对于非必要的分析或营销类 Cookie，我们将根据适用法律及实际使用情况提供相应的告知、选择或同意机制。"
    },
    {
      "kind": "paragraph",
      "text": "您可以通过浏览器设置管理或删除 Cookie，但部分设置可能影响网站功能。"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "4. 我们如何收集个人信息"
    },
    {
      "kind": "paragraph",
      "text": "我们可能通过以下方式收集个人信息："
    },
    {
      "kind": "listItem",
      "text": "您主动向我们提供，例如填写表单、注册会员、购买服务、提交医疗文件或联系客服；"
    },
    {
      "kind": "listItem",
      "text": "您在使用我们的网站、平台或其他服务时，由系统自动生成或收集；"
    },
    {
      "kind": "listItem",
      "text": "经您授权，由家庭成员、代表人或其他获授权人员向我们提供；"
    },
    {
      "kind": "listItem",
      "text": "在提供服务所必需且符合法律规定的情况下，由医疗机构、医生、合作服务提供者或其他第三方提供；"
    },
    {
      "kind": "listItem",
      "text": "从依法公开的信息来源获取；"
    },
    {
      "kind": "listItem",
      "text": "通过其他符合法律规定的方式获取。"
    },
    {
      "kind": "paragraph",
      "text": "如果个人信息来自第三方，我们将根据适用法律履行相应的告知、授权或其他合规义务。"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "5. 我们为什么使用您的个人信息"
    },
    {
      "kind": "paragraph",
      "text": "我们可能基于以下目的处理您的个人信息："
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "5.1 提供会员及家庭医疗管理服务"
    },
    {
      "kind": "paragraph",
      "text": "用于建立及维护会员资料、家庭档案、服务记录及客户联系信息；了解您的服务需求；协调医疗服务；安排预约；跟进服务进度；回应您的咨询；以及履行与您约定的服务义务。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "5.2 医疗文件整理及服务协调"
    },
    {
      "kind": "paragraph",
      "text": "在取得必要授权并符合适用法律的前提下，我们可能整理您提供的医疗文件、归纳相关信息、协助安排医疗咨询、协调医疗资源及跟进服务流程。"
    },
    {
      "kind": "paragraph",
      "text": "我们的文件整理及协调服务不旨在替代医生的诊断或治疗决定。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "5.3 客户支持及沟通"
    },
    {
      "kind": "paragraph",
      "text": "用于处理咨询、预约、投诉、反馈、服务通知、会员续费提醒及与您所使用服务有关的其他沟通。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "5.4 交易及财务管理"
    },
    {
      "kind": "paragraph",
      "text": "用于处理订单、确认付款、管理退款、核对账目、提供交易记录，以及遵守适用的会计、税务及其他法律义务。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "5.5 服务改进及系统维护"
    },
    {
      "kind": "paragraph",
      "text": "用于分析服务使用情况、排查技术问题、改进网站及数字平台功能、优化客户服务流程及评估服务质量。"
    },
    {
      "kind": "paragraph",
      "text": "在适用法律要求的情况下，我们将对相关数据进行匿名化处理或采取其他适当措施，以降低识别个人的风险。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "5.6 信息安全及风险管理"
    },
    {
      "kind": "paragraph",
      "text": "用于识别和防止未经授权的访问、欺诈、网络攻击、数据泄露及其他安全风险，并维护我们的系统及业务运营安全。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "5.7 营销及活动沟通"
    },
    {
      "kind": "paragraph",
      "text": "在适用法律允许并取得所需同意的情况下，我们可能向您发送有关我们的服务、活动、健康教育内容、产品更新或其他宣传材料的信息。"
    },
    {
      "kind": "paragraph",
      "text": "您可以使用我们提供的方式退订营销通讯。退订不会影响为提供现有服务或遵守法律义务所必需的基本沟通。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "5.8 法律及监管合规"
    },
    {
      "kind": "paragraph",
      "text": "用于遵守适用的法律、法规、监管要求、法院命令或其他具有法律约束力的要求，以及建立、行使或抗辩法律主张。"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "6. 处理个人信息的法律依据"
    },
    {
      "kind": "paragraph",
      "text": "我们将基于适用法律允许的合法依据处理个人信息。根据具体情况，可能包括："
    },
    {
      "kind": "listItem",
      "text": "为提供服务、履行合同或回应您的服务请求所必需的处理；"
    },
    {
      "kind": "listItem",
      "text": "为遵守适用的法律或监管义务所必需的处理；"
    },
    {
      "kind": "listItem",
      "text": "在适用法律允许的情况下，为合法、合理的商业目的所必需的处理；"
    },
    {
      "kind": "listItem",
      "text": "基于您的有效同意或授权进行的处理；"
    },
    {
      "kind": "listItem",
      "text": "适用法律规定的其他合法依据。"
    },
    {
      "kind": "paragraph",
      "text": "对于敏感个人信息，包括医疗及健康信息，我们将采取强化保护措施，并在适用法律要求时取得单独同意或其他特定授权。"
    },
    {
      "kind": "paragraph",
      "text": "您可以在适用法律允许的范围内撤回同意。撤回同意不影响撤回前已进行的处理的合法性，但可能影响我们继续提供依赖相关信息的某些服务的能力。"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "7. 谁可能接收您的个人信息？"
    },
    {
      "kind": "paragraph",
      "text": "我们不会在无合法依据的情况下出售您的个人信息。根据所需服务及适用法律，我们可能向以下类别的接收方披露必要的个人信息。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "7.1 我们的人员及关联方"
    },
    {
      "kind": "paragraph",
      "text": "我们可能向具有业务需要且获得适当授权的人员提供必要信息，以处理您的咨询、会员管理及服务协调事宜。"
    },
    {
      "kind": "paragraph",
      "text": "如在关联实体之间共享信息，我们将遵守适用的法律要求及相关业务安排。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "7.2 医疗机构、医生及医疗服务提供者"
    },
    {
      "kind": "paragraph",
      "text": "在您请求相关服务并已取得必要授权的情况下，我们可能向医疗机构、医生、专科医生或其他医疗服务提供者提供相关医疗文件及联系信息，以支持预约安排、医疗咨询或相关服务协调。"
    },
    {
      "kind": "paragraph",
      "text": "实际接收方、信息范围及处理安排将取决于具体服务及适用法律。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "7.3 技术及业务服务提供商"
    },
    {
      "kind": "paragraph",
      "text": "可能包括网站托管、云存储、系统维护、客服工具、通讯、支付处理、数据安全及其他业务支持服务的提供商。"
    },
    {
      "kind": "paragraph",
      "text": "我们将把提供的信息限制在相关服务所必需的范围内，并在适用法律要求时，对此类提供商施加适当的合同或其他保障措施。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "7.4 专业顾问及服务合作伙伴"
    },
    {
      "kind": "paragraph",
      "text": "在必要时，我们可能与律师、会计师、审计师、保险服务提供商或其他专业合作伙伴共享相关信息，以处理特定服务、合规、财务或争议相关事宜。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "7.5 政府及监管机构"
    },
    {
      "kind": "paragraph",
      "text": "在法律规定、合法程序或其他具有法律约束力的义务要求下，我们可能向相关政府机关、法院、监管机构或执法机构披露个人信息。"
    },
    {
      "kind": "heading",
      "level": 3,
      "text": "7.6 业务重组或资产转让"
    },
    {
      "kind": "paragraph",
      "text": "如果我们进行合并、重组、融资、资产转让或类似交易，个人信息可能作为相关业务的一部分被转让。在适用法律要求的情况下，我们将采取必要步骤通知受影响个人并确保个人信息的持续保护。"
    },
    {
      "kind": "paragraph",
      "text": "我们将根据需要限制个人信息的共享，并在适用法律要求时提供通知或取得相关授权。"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "8. 跨境传输及境外处理"
    },
    {
      "kind": "paragraph",
      "text": "由于我们的服务可能涉及中国、新加坡及其他国家或地区，您的个人信息可能需要在不同司法管辖区之间传输、访问或处理。"
    },
    {
      "kind": "paragraph",
      "text": "如发生跨境传输，我们将评估适用的法律要求，并实施必要的合规措施、技术保障及合同保护。"
    },
    {
      "kind": "paragraph",
      "text": "对于敏感个人信息，包括医疗及健康信息，我们将特别关注传输的目的和必要性、接收方、信息范围及安全安排。"
    },
    {
      "kind": "paragraph",
      "text": "在适用法律要求的情况下，我们将向您告知相关跨境传输安排，并取得任何必要同意或完成其他所需程序。"
    },
    {
      "kind": "paragraph",
      "text": "不同国家和地区的个人信息保护法律可能存在差异。我们将遵守适用的法律要求，且不会仅以本隐私声明作为跨境传输的自动授权。"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "9. 我们保留个人信息的期限"
    },
    {
      "kind": "paragraph",
      "text": "我们仅在实现本隐私声明所述目的所需的期限内保留个人信息，除非适用法律要求或允许更长的保留期限。"
    },
    {
      "kind": "paragraph",
      "text": "保留期限可能取决于："
    },
    {
      "kind": "listItem",
      "text": "我们服务关系及合同义务的性质和期限；"
    },
    {
      "kind": "listItem",
      "text": "提供和完成相关服务所需的时间；"
    },
    {
      "kind": "listItem",
      "text": "协调医疗服务及进行随访的需要；"
    },
    {
      "kind": "listItem",
      "text": "适用的会计、税务及其他法定保留要求；"
    },
    {
      "kind": "listItem",
      "text": "处理投诉、争议或保护法律权利的需要；"
    },
    {
      "kind": "listItem",
      "text": "合理的信息安全及风险管理需要。"
    },
    {
      "kind": "paragraph",
      "text": "当个人信息不再为相关目的所需时，我们将根据适用法律删除、匿名化或以其他合法方式处理该等信息。"
    },
    {
      "kind": "paragraph",
      "text": "由于技术限制、备份或法律要求，部分信息可能无法立即从所有备份系统中删除。该等信息将按照我们适用的数据保留及安全程序处理。"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "10. 我们如何保护个人信息"
    },
    {
      "kind": "paragraph",
      "text": "我们根据信息的性质、处理风险及适用法律要求，实施适当的技术和组织措施，以保护个人信息免受未经授权的访问、披露、丢失、篡改或滥用。"
    },
    {
      "kind": "paragraph",
      "text": "此类措施可能包括："
    },
    {
      "kind": "listItem",
      "text": "限制对个人信息的访问；"
    },
    {
      "kind": "listItem",
      "text": "实施身份验证及访问控制措施；"
    },
    {
      "kind": "listItem",
      "text": "使用适当的加密或安全传输技术；"
    },
    {
      "kind": "listItem",
      "text": "维护系统日志并监控异常活动；"
    },
    {
      "kind": "listItem",
      "text": "向人员提供相关保密及安全培训；"
    },
    {
      "kind": "listItem",
      "text": "适当管理技术服务提供商；"
    },
    {
      "kind": "listItem",
      "text": "维护数据备份、恢复程序及安全事件响应流程。"
    },
    {
      "kind": "paragraph",
      "text": "尽管我们采取合理的安全措施，但互联网传输和电子存储无法保证绝对安全。如发生适用法律要求通知的个人信息安全事件，我们将遵守相关通知、报告及补救义务。"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "11. AI 及自动化处理"
    },
    {
      "kind": "paragraph",
      "text": "我们可能使用人工智能（AI）工具或自动化系统，以支持客户服务、文件整理、内容生成或内部运营改进。"
    },
    {
      "kind": "paragraph",
      "text": "根据具体功能及实际使用情况，此类处理可能包括："
    },
    {
      "kind": "listItem",
      "text": "协助整理您提交的信息；"
    },
    {
      "kind": "listItem",
      "text": "生成摘要、服务记录或沟通摘要；"
    },
    {
      "kind": "listItem",
      "text": "协助处理客户咨询；"
    },
    {
      "kind": "listItem",
      "text": "支持创建健康教育或一般信息内容；"
    },
    {
      "kind": "listItem",
      "text": "改善服务工作流程及内部运营效率。"
    },
    {
      "kind": "paragraph",
      "text": "AI生成的内容可能不完整、不准确或不适合个别情况。除非经过合格专业人员的适当审核和确认，AI生成的内容不应被视为医疗诊断、治疗建议或其他专业结论。"
    },
    {
      "kind": "paragraph",
      "text": "我们将根据处理目的、数据敏感性及适用法律，评估是否可将个人信息提交给AI服务提供商，并实施适当的保障措施。"
    },
    {
      "kind": "paragraph",
      "text": "未经适当授权或合法依据，我们不会任意将可识别的医疗或健康信息用于与原始服务目的无关的公开内容生成、营销材料或训练活动。"
    },
    {
      "kind": "paragraph",
      "text": "如适用法律要求就特定AI处理活动提供额外通知或取得同意，我们将遵守该等要求。"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "12. 您的个人信息权利"
    },
    {
      "kind": "paragraph",
      "text": "根据您所在地区及适用法律，您可能有权："
    },
    {
      "kind": "listItem",
      "text": "了解我们如何收集和使用您的个人信息；"
    },
    {
      "kind": "listItem",
      "text": "请求访问或获取您的个人信息副本；"
    },
    {
      "kind": "listItem",
      "text": "请求更正或补充不准确或不完整的信息；"
    },
    {
      "kind": "listItem",
      "text": "在适用法律允许的情况下请求删除个人信息；"
    },
    {
      "kind": "listItem",
      "text": "请求限制或反对某些处理活动；"
    },
    {
      "kind": "listItem",
      "text": "在适用情况下撤回同意；"
    },
    {
      "kind": "listItem",
      "text": "在适用法律提供且技术可行的情况下，请求个人信息可携带或转移；"
    },
    {
      "kind": "listItem",
      "text": "选择退出直接营销通讯；"
    },
    {
      "kind": "listItem",
      "text": "向我们提交投诉或咨询；"
    },
    {
      "kind": "listItem",
      "text": "向有管辖权的个人信息保护机构提交投诉。"
    },
    {
      "kind": "paragraph",
      "text": "上述权利可能受适用法律的条件、例外及限制约束。"
    },
    {
      "kind": "paragraph",
      "text": "如需行使您的权利，请通过本隐私声明第16节所列联系方式联系我们。"
    },
    {
      "kind": "paragraph",
      "text": "为保护您的信息，在处理您的请求之前，我们可能需要验证您的身份或确认您有权代表相关个人行事。"
    },
    {
      "kind": "paragraph",
      "text": "我们将在适用法律要求的期限内作出回应。如法律要求或允许我们保留某些信息，或存在其他合法理由，我们可能无法完全满足请求，并将在适当情况下说明原因。"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "13. 儿童个人信息"
    },
    {
      "kind": "paragraph",
      "text": "我们的服务可能涉及家庭成员（包括儿童）的医疗健康管理。如涉及儿童个人信息，我们将根据适用法律实施适当的保护措施。"
    },
    {
      "kind": "paragraph",
      "text": "在处理儿童个人信息，特别是医疗及健康信息等敏感信息时，我们将取得父母或法定监护人的必要授权或同意，并根据适用法律要求采取适当的保护措施。"
    },
    {
      "kind": "paragraph",
      "text": "如您认为我们收集或处理儿童个人信息的方式不符合适用法律，请通过本隐私声明中的联系方式与我们联系。"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "14. 第三方网站及服务"
    },
    {
      "kind": "paragraph",
      "text": "我们的网站或数字平台可能包含指向第三方网站、社交媒体平台、支付工具或其他服务的链接。"
    },
    {
      "kind": "paragraph",
      "text": "第三方服务可能拥有其自身的隐私声明及个人信息处理实践。我们无法完全控制其处理活动。在使用此类服务之前，您应查阅其适用的隐私政策及条款。"
    },
    {
      "kind": "paragraph",
      "text": "本隐私声明不适用于不受我们控制的独立运营的第三方网站或服务。"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "15. 本隐私声明的更新"
    },
    {
      "kind": "paragraph",
      "text": "我们可能不时修订本隐私声明，以反映我们的业务、技术或适用法律的变化。"
    },
    {
      "kind": "paragraph",
      "text": "更新版本将在我们的网站上发布，并在适用法律要求时通过适当方式向您传达。"
    },
    {
      "kind": "paragraph",
      "text": "如相关变更根据适用法律需要您的同意，我们将遵循相关程序。"
    },
    {
      "kind": "paragraph",
      "text": "我们网站上发布的最新版本将适用。"
    },
    {
      "kind": "heading",
      "level": 2,
      "text": "16. 联系我们"
    },
    {
      "kind": "paragraph",
      "text": "如您对本隐私声明、我们收集和使用个人信息的方式有任何问题、请求或投诉，或希望行使您的隐私权利，请通过以下方式联系我们："
    },
    {
      "kind": "listItem",
      "text": "**公司法定名称：** Brighton Wellness Technologies Pte. Ltd."
    },
    {
      "kind": "listItem",
      "text": "**运营品牌：** LionCare（狮城医疗管家）"
    },
    {
      "kind": "listItem",
      "text": "**公司注册号（UEN）：** 202647794W"
    },
    {
      "kind": "listItem",
      "text": "**注册地址：** 808 French Road, #05-155, Kitchener Complex, Singapore 200808"
    },
    {
      "kind": "listItem",
      "text": "**联系电话：** +65 80977064"
    },
    {
      "kind": "listItem",
      "text": "**官方网站：** https://www.bwell.com.sg"
    },
    {
      "kind": "paragraph",
      "text": "**最后更新日期：2026年12月4日**"
    }
  ]
};
