// Source: 《狮城医疗管家用户手册》p.4（深度合作医疗机构）+ p.15–p.22（附录·中国会诊专家）
import type { NetworkData } from './schema';

const sgHospitals = [
  'IHH Mount Elizabeth Orchard Hospital, Singapore',
  'IHH Mount Elizabeth Novena Hospital, Singapore',
  'IHH Gleneagles Hospital, Singapore',
  'Thomson Medical Center, Singapore',
  'Farrer Park Hospital, Singapore',
  'KK Women’s and Children’s Hospital, Singapore',
  'Singapore General Hospital, Singapore',
];

const cnHospitalsZh = [
  '北京协和医院',
  '中国人民解放军总医院（301 医院）',
  '首都医科大学宣武医院',
  '首都医科大学附属北京朝阳医院',
  '首都医科大学附属北京安贞医院',
  '首都医科大学附属北京天坛医院',
  '首都医科大学附属北京中医医院',
  '北京积水潭医院',
  '中国医学科学院肿瘤医院',
  '中国医学科学院阜外医院',
  '首都医科大学附属北京世纪坛医院',
  '北京同仁医院',
  '中日友好医院',
  '北京航天总医院',
  '北京大学人民医院',
  '北京大学肿瘤医院',
  '北京大学第一医院',
  '北京大学第三医院',
  '北京大学首钢医院',
  '北京市海淀医院',
  '北京大学国际医院',
  '复旦大学附属中山医院',
  '复旦大学附属华山医院',
  '上海交通大学附属瑞金医院',
  '上海交通大学医学院附属仁济医院',
  '复旦大学附属肿瘤医院',
  '复旦大学附属儿科医院',
  '同济大学附属肺科医院',
];

const cnHospitalsEn = [
  'Peking Union Medical College Hospital',
  'Chinese PLA General Hospital (301 Hospital)',
  'Xuanwu Hospital, Capital Medical University',
  'Beijing Chaoyang Hospital, Capital Medical University',
  'Beijing Anzhen Hospital, Capital Medical University',
  'Beijing Tiantan Hospital, Capital Medical University',
  'Beijing Hospital of Traditional Chinese Medicine, Capital Medical University',
  'Beijing Jishuitan Hospital',
  'Cancer Hospital, Chinese Academy of Medical Sciences',
  'Fuwai Hospital, Chinese Academy of Medical Sciences',
  'Beijing Shijitan Hospital, Capital Medical University',
  'Beijing Tongren Hospital',
  'China-Japan Friendship Hospital',
  'Beijing Aerospace General Hospital',
  'Peking University People’s Hospital',
  'Peking University Cancer Hospital',
  'Peking University First Hospital',
  'Peking University Third Hospital',
  'Peking University Shougang Hospital',
  'Beijing Haidian Hospital',
  'Peking University International Hospital',
  'Zhongshan Hospital, Fudan University',
  'Huashan Hospital, Fudan University',
  'Ruijin Hospital, Shanghai Jiao Tong University',
  'Renji Hospital, Shanghai Jiao Tong University School of Medicine',
  'Fudan University Shanghai Cancer Center',
  'Children’s Hospital of Fudan University',
  'Shanghai Pulmonary Hospital, Tongji University',
];

export const network: { zh: NetworkData; en: NetworkData } = {
  zh: {
    title: '医疗网络',
    englishTitle: 'Medical network',
    intro:
      '深度合作医疗机构与中国会诊专家。具体合作项目、专家出诊与预约安排以实际确认为准。',
    hospitalsLabel: '深度合作医疗机构',
    hospitalsIntro:
      '新加坡 7 家、中国 28 家深度合作医疗机构，覆盖肿瘤、心血管、妇产儿科、消化、泌尿、神经等主要专科方向。',
    groups: [
      {
        label: '新加坡',
        englishLabel: 'Singapore',
        items: sgHospitals,
      },
      {
        label: '中国',
        englishLabel: 'China',
        items: cnHospitalsZh,
      },
    ],
    experts: {
      label: '中国会诊专家',
      englishLabel: 'China consulting specialists',
      intro:
        '覆盖肿瘤外科、头颈外科、胸外科、心血管、泌尿外科、妇科肿瘤、放疗、神经外科、消化内镜与肿瘤内科等领域。',
      headers: ['专家', '机构 · 科室 · 职称', '擅长领域'],
      items: [
        {
          index: '01',
          name: '路夷平',
          role: '肿瘤外科领军专家',
          institution: '首都医科大学附属北京中医医院 · 大外科主任兼肿瘤外科主任，外科学术带头人',
          specialty: '胃肠道肿瘤、肝癌、肝门胆管癌外科；复杂疝病微创手术及胰腺肿瘤综合诊疗。',
        },
        {
          index: '02',
          name: '姚力',
          role: '肛肠外科领军专家',
          institution: '中日友好医院 · 普外科、结直肠外科，副主任医师',
          specialty: '微创治疗消化道肿瘤；腹腔镜超低位直肠癌保肛手术及腹腔镜胆囊手术。',
        },
        {
          index: '03',
          name: '殷玉林',
          role: '头颈肿瘤外科专家',
          institution: '中国医学科学院肿瘤医院 · 头颈外科，主任医师',
          specialty: '口咽、喉咽、涎腺、副鼻窦及甲状腺肿瘤手术；颈部不明原发灶转移癌诊疗。',
        },
        {
          index: '04',
          name: '刘子文',
          role: '普外科权威专家',
          institution: '北京协和医院 · 基本外科，主任医师、博士、博士生导师',
          specialty: '胰腺癌、胃癌、甲状腺癌及腹壁疝外科治疗；复杂腹壁疝修补。',
        },
        {
          index: '05',
          name: '田艳涛',
          role: '胰胃外科领军专家',
          institution: '中国医学科学院肿瘤医院 · 胰胃外科，主任医师、教授、博士生导师',
          specialty: '胃癌、胰腺癌、胃肠间质瘤及十二指肠、小肠肿瘤的微创与综合治疗。',
        },
        {
          index: '06',
          name: '张海增',
          role: '结直肠外科权威专家',
          institution: '中国医学科学院肿瘤医院 · 结直肠外科，主任医师，博士生导师、协和特聘教授',
          specialty: '结直肠肿瘤；直肠癌保肛与性功能保留手术及肝转移综合治疗。',
        },
        {
          index: '07',
          name: '乔岐禄',
          role: '大外科资深专家',
          institution: '北京大学第一医院 · 胃肠外科，主任医师、教授，医学博士',
          specialty: '肝胆胰、胃肠道及甲状腺肿瘤诊治；复杂肿瘤根治性外科手术。',
        },
        {
          index: '08',
          name: '孟化',
          role: '减重代谢外科领军专家',
          institution: '中日友好医院 · 普外科、代谢减重中心，主任医师、教授，医学博士',
          specialty: '肥胖症与 2 型糖尿病减重代谢手术；腹腔镜治疗胃食管反流等疾病。',
        },
        {
          index: '09',
          name: '陈雷',
          role: '肝胆外科专家',
          institution: '北京大学人民医院 · 肝胆胰外科，主任医师、副教授，医学博士',
          specialty: '肝胆胰脾疾病及消化系统肿瘤诊治；各类复杂肝胆胰微创手术。',
        },
        {
          index: '10',
          name: '武爱文',
          role: '胃肠外科专家',
          institution: '北京大学肿瘤医院 · 胃肠外科，主任医师、教授',
          specialty: '胃肠肿瘤个体化手术、直肠癌低位保肛与器官保留、复发转移综合治疗。',
        },
        {
          index: '11',
          name: '魏博',
          role: '胸外科专家',
          institution: '首都医科大学附属北京天坛医院 · 胸外科，主任医师、教授、博士生导师',
          specialty: '肺癌、食管癌、纵隔肿瘤与颈胸交界部疑难肿瘤的外科及综合治疗。',
        },
        {
          index: '12',
          name: '魏以祯',
          role: '心血管专家',
          institution: '中国医学科学院阜外医院 · 血管中心三病区，主任医师',
          specialty: '心脏大血管外科及杂交手术，涵盖瓣膜病、冠心病、先心病和主动脉疾病。',
        },
        {
          index: '13',
          name: '张青',
          role: '肿瘤科专家',
          institution: '首都医科大学附属北京中医医院 · 肿瘤科，明医馆主任、教授、研究生导师',
          specialty: '肝癌、胃肠癌、乳腺癌、肺癌等疑难肿瘤的中西医结合诊疗。',
        },
        {
          index: '14',
          name: '蔡建良',
          role: '泌尿外科专家',
          institution: '北京航天总医院 · 泌尿外科，主任医师，医学博士、教授、硕士研究生导师',
          specialty: '泌尿及男性生殖系统肿瘤微创手术；复杂腔内和腹腔镜手术。',
        },
        {
          index: '15',
          name: '陈达',
          role: '泌尿外科专家',
          institution: '首都医科大学附属北京世纪坛医院 · 泌尿外科，主任医师，医学博士',
          specialty: '泌尿结石、前列腺及泌尿系统肿瘤微创治疗，包括剜除、消融与碎石。',
        },
        {
          index: '16',
          name: '张宁',
          role: '泌尿肿瘤微创领军专家',
          institution: '北京安贞医院 · 泌尿外科，主任医师、教授、博士生导师',
          specialty: '肾癌、前列腺癌等泌尿系统肿瘤机器人及腹腔镜手术；尿失禁微创治疗。',
        },
        {
          index: '17',
          name: '徐刚',
          role: '肿瘤放疗科专家',
          institution: '北京大学肿瘤医院 · 肿瘤放疗科，副主任医师',
          specialty: '淋巴瘤及呼吸、消化、乳腺、妇科、头颈等多系统肿瘤放射治疗。',
        },
        {
          index: '18',
          name: '白吉伟',
          role: '神经外科专家',
          institution: '首都医科大学附属北京天坛医院 · 神经外科，副教授、硕士研究生导师',
          specialty: '内镜微创治疗垂体瘤、脊索瘤、颅咽管瘤及脑室内肿瘤等。',
        },
        {
          index: '19',
          name: '吴鸣',
          role: '妇科肿瘤科专家',
          institution: '北京协和医院 · 妇科肿瘤科，主任医师、教授',
          specialty: '宫颈癌、卵巢癌、外阴癌等妇科肿瘤手术及妇科腹腔镜疑难诊疗。',
        },
        {
          index: '20',
          name: '王林恒',
          role: '消化科专家',
          institution: '北京中医药大学东方医院 · 消化科，主任医师',
          specialty: 'ERCP 微创治疗、胰胆管取石、胆胰支架引流及胆管肿瘤射频治疗。',
        },
        {
          index: '21',
          name: '周蕾',
          role: '肿瘤内科专家',
          institution: '首都医科大学附属北京世纪坛医院 · 肿瘤内科，主任医师，肿瘤学医学博士',
          specialty: '结直肠癌、胃癌、胰腺癌、肝胆肿瘤、肺癌及乳腺癌等实体瘤诊治。',
        },
        {
          index: '22',
          name: '邸岩',
          role: '肿瘤内科专家',
          institution: '首都医科大学附属北京世纪坛医院 · 肿瘤内科，副主任医师',
          specialty: '肺癌、消化道肿瘤及肝癌等放化疗和免疫治疗，兼顾老年疑难重症。',
        },
      ],
    },
    note: '专家名单与职称信息以《狮城医疗管家用户手册》为准；具体会诊安排需根据病情、专家出诊与合规要求确认，不构成对诊疗结果的承诺。',
  },
  en: {
    title: 'Medical network',
    englishTitle: 'Medical network',
    intro:
      'Deeply partnered medical institutions and China consulting specialists. Specific programmes, specialist availability and appointments are confirmed case by case.',
    hospitalsLabel: 'Deeply partnered institutions',
    hospitalsIntro:
      'Seven deeply partnered institutions in Singapore and 28 in China, covering oncology, cardiovascular, maternal and paediatric, gastroenterology, urology and neurosurgery.',
    groups: [
      {
        label: 'Singapore',
        englishLabel: 'Singapore',
        items: sgHospitals,
      },
      {
        label: 'China',
        englishLabel: 'China',
        items: cnHospitalsEn,
      },
    ],
    experts: {
      label: 'China consulting specialists',
      englishLabel: 'China consulting specialists',
      intro:
        'Covering surgical oncology, head and neck surgery, thoracic surgery, cardiovascular surgery, urology, gynaecological oncology, radiation oncology, neurosurgery, digestive endoscopy and medical oncology.',
      headers: ['Specialist', 'Institution · department · title', 'Areas of expertise'],
      items: [
        {
          index: '01',
          name: 'Lu Yiping',
          role: 'Leading surgical oncologist',
          institution:
            'Beijing Hospital of Traditional Chinese Medicine, Capital Medical University · Director of General Surgery and Surgical Oncology; academic leader in surgery',
          specialty:
            'Surgery for gastrointestinal tumours, liver cancer and hilar cholangiocarcinoma; minimally invasive surgery for complex hernia and comprehensive management of pancreatic tumours.',
        },
        {
          index: '02',
          name: 'Yao Li',
          role: 'Leading colorectal surgeon',
          institution:
            'China-Japan Friendship Hospital · General Surgery / Colorectal Surgery, associate chief physician',
          specialty:
            'Minimally invasive treatment of gastrointestinal tumours; laparoscopic ultra-low rectal cancer sphincter-preserving surgery and laparoscopic cholecystectomy.',
        },
        {
          index: '03',
          name: 'Yin Yulin',
          role: 'Head and neck surgical oncologist',
          institution:
            'Cancer Hospital, Chinese Academy of Medical Sciences · Head and Neck Surgery, chief physician',
          specialty:
            'Surgery for oropharyngeal, hypopharyngeal, salivary gland, paranasal sinus and thyroid tumours; diagnosis and treatment of cervical metastases of unknown primary.',
        },
        {
          index: '04',
          name: 'Liu Ziwen',
          role: 'Leading general surgeon',
          institution:
            'Peking Union Medical College Hospital · General Surgery, chief physician, MD, doctoral supervisor',
          specialty:
            'Surgery for pancreatic, gastric and thyroid cancer and abdominal wall hernia; complex abdominal wall hernia repair.',
        },
        {
          index: '05',
          name: 'Tian Yantao',
          role: 'Leading pancreatic and gastric surgeon',
          institution:
            'Cancer Hospital, Chinese Academy of Medical Sciences · Pancreatic and Gastric Surgery, chief physician, professor, doctoral supervisor',
          specialty:
            'Minimally invasive and comprehensive treatment of gastric cancer, pancreatic cancer, gastrointestinal stromal tumours, and duodenal and small bowel tumours.',
        },
        {
          index: '06',
          name: 'Zhang Haizeng',
          role: 'Leading colorectal surgeon',
          institution:
            'Cancer Hospital, Chinese Academy of Medical Sciences · Colorectal Surgery, chief physician, doctoral supervisor, PUMC distinguished professor',
          specialty:
            'Colorectal tumours; sphincter-preserving and sexual-function-preserving surgery for rectal cancer, and comprehensive treatment of liver metastases.',
        },
        {
          index: '07',
          name: 'Qiao Qilu',
          role: 'Senior general surgeon',
          institution:
            'Peking University First Hospital · Gastrointestinal Surgery, chief physician, professor, MD',
          specialty:
            'Diagnosis and treatment of hepatobiliary, pancreatic, gastrointestinal and thyroid tumours; complex radical oncological surgery.',
        },
        {
          index: '08',
          name: 'Meng Hua',
          role: 'Leading bariatric and metabolic surgeon',
          institution:
            'China-Japan Friendship Hospital · General Surgery, Metabolic and Bariatric Centre, chief physician, professor, MD',
          specialty:
            'Bariatric and metabolic surgery for obesity and type 2 diabetes; laparoscopic treatment of gastro-oesophageal reflux and related conditions.',
        },
        {
          index: '09',
          name: 'Chen Lei',
          role: 'Hepatobiliary surgeon',
          institution:
            'Peking University People’s Hospital · Hepatobiliary and Pancreatic Surgery, chief physician, associate professor, MD',
          specialty:
            'Diagnosis and treatment of hepatobiliary, pancreatic and splenic disease and digestive tract tumours; complex minimally invasive hepatobiliary and pancreatic surgery.',
        },
        {
          index: '10',
          name: 'Wu Aiwen',
          role: 'Gastrointestinal surgeon',
          institution:
            'Peking University Cancer Hospital · Gastrointestinal Surgery, chief physician, professor',
          specialty:
            'Individualised surgery for gastrointestinal tumours, low rectal cancer sphincter preservation and organ preservation, and comprehensive treatment of recurrence and metastasis.',
        },
        {
          index: '11',
          name: 'Wei Bo',
          role: 'Thoracic surgeon',
          institution:
            'Beijing Tiantan Hospital, Capital Medical University · Thoracic Surgery, chief physician, professor, doctoral supervisor',
          specialty:
            'Surgical and comprehensive treatment of lung cancer, oesophageal cancer, mediastinal tumours and complex tumours at the cervicothoracic junction.',
        },
        {
          index: '12',
          name: 'Wei Yizhen',
          role: 'Cardiovascular specialist',
          institution:
            'Fuwai Hospital, Chinese Academy of Medical Sciences · Vascular Centre Ward III, chief physician',
          specialty:
            'Cardiac and great-vessel surgery and hybrid procedures, covering valvular disease, coronary artery disease, congenital heart disease and aortic disease.',
        },
        {
          index: '13',
          name: 'Zhang Qing',
          role: 'Oncology specialist',
          institution:
            'Beijing Hospital of Traditional Chinese Medicine, Capital Medical University · Oncology, Director of Mingyi Clinic, professor, postgraduate supervisor',
          specialty:
            'Integrated Chinese and Western medicine for complex tumours including liver, gastric, breast and lung cancer.',
        },
        {
          index: '14',
          name: 'Cai Jianliang',
          role: 'Urological surgeon',
          institution:
            'Beijing Aerospace General Hospital · Urology, chief physician, MD, professor, master’s supervisor',
          specialty:
            'Minimally invasive surgery for urological and male reproductive system tumours; complex endourological and laparoscopic procedures.',
        },
        {
          index: '15',
          name: 'Chen Da',
          role: 'Urological surgeon',
          institution:
            'Beijing Shijitan Hospital, Capital Medical University · Urology, chief physician, MD',
          specialty:
            'Minimally invasive treatment of urinary stones, prostate and urological tumours, including enucleation, ablation and lithotripsy.',
        },
        {
          index: '16',
          name: 'Zhang Ning',
          role: 'Leading minimally invasive urological oncologist',
          institution:
            'Beijing Anzhen Hospital · Urology, chief physician, professor, doctoral supervisor',
          specialty:
            'Robotic and laparoscopic surgery for kidney, prostate and other urological tumours; minimally invasive treatment of urinary incontinence.',
        },
        {
          index: '17',
          name: 'Xu Gang',
          role: 'Radiation oncologist',
          institution:
            'Peking University Cancer Hospital · Radiation Oncology, associate chief physician',
          specialty:
            'Radiotherapy for lymphoma and tumours of the respiratory, digestive, breast, gynaecological and head and neck systems.',
        },
        {
          index: '18',
          name: 'Bai Jiwei',
          role: 'Neurosurgeon',
          institution:
            'Beijing Tiantan Hospital, Capital Medical University · Neurosurgery, associate professor, master’s supervisor',
          specialty:
            'Endoscopic minimally invasive treatment of pituitary adenoma, chordoma, craniopharyngioma and intraventricular tumours.',
        },
        {
          index: '19',
          name: 'Wu Ming',
          role: 'Gynaecological oncologist',
          institution:
            'Peking Union Medical College Hospital · Gynaecological Oncology, chief physician, professor',
          specialty:
            'Surgery for cervical, ovarian and vulvar cancer and complex diagnostic and therapeutic gynaecological laparoscopy.',
        },
        {
          index: '20',
          name: 'Wang Linheng',
          role: 'Gastroenterology specialist',
          institution:
            'Dongfang Hospital, Beijing University of Chinese Medicine · Gastroenterology, chief physician',
          specialty:
            'Minimally invasive ERCP, pancreatobiliary stone extraction, biliary and pancreatic stenting, and radiofrequency treatment of bile duct tumours.',
        },
        {
          index: '21',
          name: 'Zhou Lei',
          role: 'Medical oncologist',
          institution:
            'Beijing Shijitan Hospital, Capital Medical University · Medical Oncology, chief physician, MD in Oncology',
          specialty:
            'Diagnosis and treatment of solid tumours including colorectal, gastric, pancreatic, hepatobiliary, lung and breast cancer.',
        },
        {
          index: '22',
          name: 'Di Yan',
          role: 'Medical oncologist',
          institution:
            'Beijing Shijitan Hospital, Capital Medical University · Medical Oncology, associate chief physician',
          specialty:
            'Chemoradiotherapy and immunotherapy for lung cancer, gastrointestinal tumours and liver cancer, including complex cases in older patients.',
        },
      ],
    },
    note: 'Specialist names and titles follow the LionCare Family Medical Concierge User Manual. Specific consultation arrangements depend on the condition, specialist availability and compliance requirements, and do not constitute a promise of treatment outcome.',
  },
};

export default network;
