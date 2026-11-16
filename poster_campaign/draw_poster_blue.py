#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""狮城医管家 · 广告视觉版长图海报
Pillow 直绘 PNG｜实景日落背景 + 毛笔书法大标题 + 金色「首发」徽章
零积分 / 无水印 / 中文逐字精确 / 内容完整不截断
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from poster_lib import (Canvas, mix, CREAM, CARD, GOLD, GOLD_L, GOLD_D,
                        GOLD_PL, NAVY, NAVY_D, ORANGE, INK, MUTED, WHITE,
                        LINE, WARM_HI, WARM_MID, WARM_LOW, CREAM_TX, SOFT_TX)

# ===== 蓝金配色覆盖（内容/字号/布局与暖金版完全一致，仅配色不同）=====
# 取色自原版海报：深蓝 #11539D / 金 #CB9E53 / 浅蓝白背景 / 白卡片浅蓝边
CREAM_TX = (10, 58, 112)       # 内容区主文字：深蓝
SOFT_TX  = (58, 106, 158)      # 内容区次要文字：中蓝
GOLD_L   = (176, 130, 46)      # 金色强调
WARM_MID = (238, 247, 255)     # 内容区底色：浅蓝白
WARM_LOW = (214, 233, 250)     # 内容区底色：浅蓝
INK_DEEP = (10, 58, 112)       # 深蓝主文字
INK_BODY = (38, 88, 145)       # 正文中蓝
GOLD_LINE = (150, 190, 228)    # 浅蓝底上的浅蓝线
BG_BOT   = (238, 247, 255)     # 页头渐隐目标色（与内容区顶色一致）
HERO_GOLD = (255, 216, 146)    # 页头照片上的亮金
NUM_BG    = (206, 229, 248)    # 浅蓝底上的编号圆底色
NAVY_BLK  = (10, 62, 124)      # 深蓝实色块
GOLD_TXT  = (255, 214, 130)    # 深蓝块上的金字
CARD_WHITE= (255, 255, 255)    # 纯白卡片

W = 1200
M = 72
CW = W - 2 * M
PHOTO = "/Users/dragon/dstudio/lioncare/poster_campaign/photo_blue.png"
FOOT_BG_A  = (232, 244, 255)   # 页脚渐变上
FOOT_BG_B  = (198, 224, 248)   # 页脚渐变下
FOOT_LINE  = (150, 190, 228)   # 统一分隔线
FOOT_GLOW  = (150, 200, 250)   # 柔光
QR_INNER   = (246, 252, 255)   # 二维码内框
TITLE_GLOW = (190, 222, 255)   # 标题光晕

c = Canvas(W, 5600, scale=2, bg=WARM_MID)

# ============================================================
# 全部原文（逐字来自四张图；与 fact-ledger.md 一致）
# ============================================================
BRAND_CN = "狮城医管家"
BRAND_EN = "LionCare"
BRAND_FULL = "LionCare Family Medical Concierge"
SLOGAN_HERO = "在新加坡生活，真正困难的往往不是“没有医院”，而是“不知道下一步怎么办”。"
WHY_TITLE = "为什么需要LionCare"
WHY_CARDS = [
    ("日常看病", "孩子发烧、老人慢病、突然不舒服, 到底应该找 GP、专科还是医院?"),
    ("重大疾病", "面对不同医生和治疗方案, 如何获得独立、可信的第二意见?"),
    ("家庭健康", "体检、疫苗、筛查、慢病和家庭健康记录, 谁来长期管理?"),
    ("中新两地", "在中国的亲人有医疗需求的时候, 谁能解决就医的问题? 孩子在寒暑假回国的时候, 谁能协调集中解决检查和治疗的问题?"),
]
SYS_TITLE = "一个家庭, 一套完整医疗支持体系"
SYS_SUB = "四大解决方案"
SYS_CARDS = [
    ("01", "就医管家", "看病、检查、住院、手术、陪诊", "需要看病时, 找对医生, 跑通全流程"),
    ("02", "重疾管家", "第二意见、专家匹配、MDT、治疗协调", "重大疾病时, 把复杂决策变成清晰路径"),
    ("03", "健康管家", "体检、疫苗、癌症筛查、慢病、营养康复", "还没生病时, 也有人长期管理"),
    ("04", "跨境管家", "中新病历、用药、专家与医疗流程衔接", "两套医疗体系, 一套流程走通"),
]
HOSP_TITLE = "深度合作医疗机构"
SG = [
    "IHH Mount Elizabeth Orchard Hospital Singapore",
    "IHH Mount Elizabeth Novena Hospital Singapore",
    "IHH Gleneagles Hospital Singapore",
    "Thomson Medical Center Singapore",
    "Farrer Park Hospital Singapore",
    "KK Women's and Children Hospital, Singapore",
    "Singapore General Hospital, Singapore",
]
CN = [
    "北京协和医院", "中国人民解放军总医院(301医院)",
    "首都医科大学宣武医院", "首都医科大学附属北京朝阳医院",
    "首都医科大学附属北京安贞医院", "首都医科大学附属北京天坛医院",
    "首都医科大学附属北京中医医院", "北京积水潭医院",
    "中国医学科学院肿瘤医院", "中国医学科学院阜外医院",
    "首都医科大学附属北京世纪坛医院", "北京同仁医院",
    "中日友好医院", "北京航天总医院",
    "北京大学人民医院", "北京大学肿瘤医院",
    "北京大学第一医院", "北京大学第三医院",
    "北京大学首钢医院", "北京市海淀医院",
    "北京大学国际医院", "复旦大学附属中山医院",
    "复旦大学附属华山医院", "上海交通大学附属瑞金医院",
    "上海交通大学医学院附属仁济医院", "复旦大学附属肿瘤医院",
    "复旦大学附属儿科医院", "同济大学附属肺科医院",
]
ADV_TITLE = "产品与核心优势"
ADV_EN = "PRODUCTS & CORE ADVANTAGES"
ADV_SUB = "年度会员包含"
ADV_ITEMS = [
    "家庭医疗档案 | Family Medical Profile",
    "每年1次医生年度家庭健康战略评估",
    "全年医疗需求入口与医疗导航",
    "每年1次重大医疗决策支持(基础协调与病历资料梳理)",
    "年度家庭健康报告",
    "LionCare会员体系内的优先协调与会员权益",
    "7*24小时健康管理师响应",
]
PRICE = "S$1899 年/家庭"
QUOTE = "您购买的不是几次陪诊或几项折扣, 而是一整年的家庭医疗管理关系。"
TEL = "+65 8097 7064"
ADDR = "BRIGHTON WELLNESS TECHNOLOGIES PTE. LTD.  ·  808 FRENCH ROAD, #05-155, KITCHENER COMPLEX, SINGAPORE 200808"

REQUIRED = ([BRAND_CN, BRAND_EN, BRAND_FULL, SLOGAN_HERO, WHY_TITLE,
             SYS_TITLE, SYS_SUB, HOSP_TITLE, ADV_TITLE, ADV_EN, ADV_SUB,
             PRICE, QUOTE]
            + [v for pair in WHY_CARDS for v in pair]
            + [v for row in SYS_CARDS for v in row]
            + SG + CN + ADV_ITEMS)

# ============================================================
# 通用装饰
# ============================================================
def section_head(y, num, cn, en):
    """金色编号圆徽 + 中文书法标题 + 英文小标 + 金线"""
    c.ellipse((M, y + 4, M + 62, y + 66), fill=NAVY_BLK)
    c.text_center(M + 31, y + 14, num, "sans_b", 27, WHITE)
    c.glow_text(M + 84, y - 2, cn, "song_black", 52, CREAM_TX,
                glow=(190, 222, 255), radius=9)
    cw = c.tw(cn, "song_black", 52)
    c.text(M + 106 + cw, y + 26, en, "sans_b", 19, GOLD_L)
    c.line([(M, y + 86), (W - M, y + 86)], (150, 190, 228), 2)
    c.line([(M, y + 86), (M + 200, y + 86)], GOLD_L, 3)
    return y + 116


def gold_plus(x, y, r=17):
    """参考图中的橙色圆形加号（地区/条目标记）"""
    c.ellipse((x - r, y - r, x + r, y + r), fill=NAVY_BLK)
    c.rect((x - 2.5, y - 9, x + 2.5, y + 9), WHITE)
    c.rect((x - 9, y - 2.5, x + 9, y + 2.5), WHITE)


def glass(b, radius=18, alpha=30, border=GOLD_LINE):
    """浅暖底上的清爽暖白实色卡片 + 金边（温馨明亮，不使用暗色玻璃）"""
    c.rect(b, CARD_WHITE, radius=radius, outline=border, width=1.5)


# ============================================================
# 1. HERO：整幅滨海湾日落照片 + 白色毛笔大标题 + 首发徽章
# ============================================================
def hero(y):
    H = 1000
    # 实景照片铺满页头（本身即暖橙日暮，仅极轻压暗保证白字可读）
    c.photo(PHOTO, (0, y, W, y + H), darken=0.0)
    c.fade_v((0, y, W, y + 300), (8, 48, 100), 62, 0)
    # 底部由照片自然过渡到「暖奶油」内容区，不再压成深棕
    c.fade_v((0, y + 520, W, y + 820), BG_BOT, 0, 255)
    c.rect((0, y + 820, W, y + H), BG_BOT)

    # 顶部细则 + 品牌
    c.text(M, y + 30, "*条款以本公司规则为准", "sans", 17, (238, 246, 255))
    c.text(M, y + 82, "SINGAPORE", "sans_b", 22, (230, 242, 255))
    c.line([(M, y + 122), (M + 96, y + 122)], HERO_GOLD, 3)

    # 右上角：金色圆形「首发」徽章（替换原圆形加号）
    c.launch_badge(W - 128, y + 132, r=80)

    # 英文品牌名（参考图位置：标题上方居中）
    c.text_center(W / 2 - 30, y + 150, BRAND_EN, "brush_kai", 46, (240, 248, 255))

    # 白色毛笔书法大标题
    title_size = 196
    tw = c.tw(BRAND_CN, "brush", title_size)
    tx = (W - tw) / 2
    c.glow_text(tx, y + 214, BRAND_CN, "brush", title_size, WHITE,
                glow=(210, 232, 255), radius=15, stroke=1,
                stroke_fill=(255, 255, 255))

    # 副标：中英文正式全称
    c.text_center(W / 2, y + 448, BRAND_FULL, "sans_b", 26, (238, 246, 255))

    # 价格：弱化（不突出）
    c.text_center(W / 2, y + 540, PRICE, "sans_b", 27, (232, 244, 255))
    c.drawn_text.append(PRICE)

    # 核心口号：温暖焦糖橙实色块 + 白字（明亮暖色，广告记忆点）
    c.rect((M, y + 606, W - M, y + 776), NAVY_BLK, radius=20,
           outline=(120, 170, 220), width=1.5)
    c.line([(M + 20, y + 622), (M + 20, y + 760)], HERO_GOLD, 5)
    _p1, _p2 = SLOGAN_HERO.split("而是", 1)
    sl = [_p1, "而是" + _p2]
    assert "".join(sl) == SLOGAN_HERO
    c.drawn_text.append(SLOGAN_HERO)
    yy = y + 640
    for ln in sl:
        c.glow_text(M + 48, yy, ln, "song_black", 39, GOLD_TXT,
                    glow=(255, 226, 170), radius=7)
        yy += 58

    # 底部主张条（落在暖奶油过渡区，改深棕字）
    c.text_center(W / 2, y + 826, SYS_TITLE, "brush_kai", 46, INK_DEEP)
    c.drawn_text.append(SYS_TITLE)
    c.line([(W / 2 - 240, y + 900), (W / 2 + 240, y + 900)], (150, 190, 228), 2)
    return y + H


# ============================================================
# 2. 深棕暖调内容区背景（贯穿到底）
# ============================================================
def warm_bg(y, h):
    c.gradient((0, y, W, y + h), WARM_MID, WARM_LOW, vertical=True)
    # 右上角柔光，避免死板
    c.glow(W - 60, y + 120, 420, (120, 180, 240), alpha=16)
    c.glow(60, y + h - 200, 380, (130, 186, 240), alpha=12)


# ============================================================
# 3. 为什么需要 LionCare（4 玻璃卡片）
# ============================================================
def why(y):
    y = section_head(y, "01", WHY_TITLE, "WHY LIONCARE")
    gap = 22
    cw = (CW - gap) / 2
    h = 238
    for i, (t, body) in enumerate(WHY_CARDS):
        col, row = i % 2, i // 2
        x = M + col * (cw + gap)
        yy = y + row * (h + gap)
        glass((x, yy, x + cw, yy + h), radius=18, alpha=34)
        # 卡片顶部金条 + 橙色加号
        gold_plus(x + 42, yy + 40, r=16)
        c.glow_text(x + 74, yy + 16, t, "song_black", 33, CREAM_TX,
                    glow=(190, 222, 255), radius=6)
        c.drawn_text.append(t)
        c.line([(x + 28, yy + 72), (x + cw - 28, yy + 72)], GOLD_LINE, 1.5)
        ny = c.paragraph(x + 28, yy + 92, body, "sans", 25, CREAM_TX,
                         cw - 56, 40)
        assert ny <= yy + h - 14, f"WHY card {i} overflow"
    return y + 2 * h + gap + 54


# ============================================================
# 4. 四大解决方案
# ============================================================
def solutions(y):
    y = section_head(y, "02", SYS_SUB, "FOUR SOLUTIONS")
    c.text(M, y - 20, "两套医疗体系 · 一站式家庭医疗管理", "sans", 24, SOFT_TX)
    y += 28
    gap = 22
    cw = (CW - gap) / 2
    h = 248
    for i, (num, name, svc, val) in enumerate(SYS_CARDS):
        col, row = i % 2, i // 2
        x = M + col * (cw + gap)
        yy = y + row * (h + gap)
        glass((x, yy, x + cw, yy + h), radius=18, alpha=32)
        c.rect((x, yy + 20, x + 7, yy + h - 20), NAVY_BLK, radius=3)
        c.text(x + 30, yy + 18, num, "brush_kai", 52, GOLD_L)
        nw = c.tw(num, "brush_kai", 52)
        c.glow_text(x + 44 + nw, yy + 30, name, "song_black", 35, CREAM_TX,
                    glow=(190, 222, 255), radius=6)
        c.drawn_text.extend([num, name])
        c.line([(x + 30, yy + 94), (x + cw - 30, yy + 94)], GOLD_LINE, 1.5)
        c.paragraph(x + 30, yy + 112, svc, "sans_b", 25, INK_DEEP, cw - 60, 38)
        c.paragraph(x + 30, yy + 186, val, "sans", 23, SOFT_TX, cw - 60, 36)
    return y + 2 * h + gap + 56


# ============================================================
# 5. 深度合作医疗机构（核心：新加坡 7 + 中国 28，完整罗列）
# ============================================================
def hospitals(y):
    y = section_head(y, "03", HOSP_TITLE, "DEEP COOPERATIVE MEDICAL INSTITUTIONS")

    # 新加坡：整块玻璃卡，7 条英文
    sg_h = 66 + 7 * 56 + 24
    glass((M, y, W - M, y + sg_h), radius=20, alpha=36)
    c.rect((M, y + 22, M + 7, y + sg_h - 22), NAVY_BLK, radius=3)
    gold_plus(M + 56, y + 44, r=19)
    c.glow_text(M + 90, y + 18, "新加坡", "song_black", 36, CREAM_TX,
                glow=(190, 222, 255), radius=6)
    cw_ = c.tw("新加坡", "song_black", 36)
    c.text(M + 108 + cw_, y + 36, "SINGAPORE  ·  7 家", "sans_b", 21, GOLD_L)
    c.line([(M + 34, y + 78), (W - M - 34, y + 78)], GOLD_LINE, 1.5)
    for i, name in enumerate(SG):
        yy = y + 92 + i * 56
        c.ellipse((M + 36, yy + 4, M + 66, yy + 34), fill=NUM_BG)
        c.text_center(M + 51, yy + 8, f"{i+1:02d}", "sans_b", 18, INK_DEEP)
        c.text(M + 84, yy + 2, name, "sans_b", 27, INK_DEEP)
        c.drawn_text.append(name)
    y += sg_h + 30

    # 中国：双栏 28 条
    half = 14
    col_gap = 26
    colw = (CW - col_gap) / 2
    cn_h = 76 + half * 54 + 28
    glass((M, y, W - M, y + cn_h), radius=20, alpha=32)
    c.rect((M, y + 22, M + 7, y + cn_h - 22), NAVY_BLK, radius=3)
    gold_plus(M + 56, y + 44, r=19)
    c.glow_text(M + 90, y + 18, "中国", "song_black", 36, CREAM_TX,
                glow=(190, 222, 255), radius=6)
    nw = c.tw("中国", "song_black", 36)
    c.text(M + 108 + nw, y + 36, "CHINA  ·  28 家", "sans_b", 21, GOLD_L)
    c.line([(M + 34, y + 78), (W - M - 34, y + 78)], GOLD_LINE, 1.5)
    c.line([(M + colw + col_gap / 2, y + 96),
            (M + colw + col_gap / 2, y + cn_h - 26)], GOLD_LINE, 1.5)
    for i, name in enumerate(CN):
        col, row = i // half, i % half
        x = M + 30 + col * (colw + col_gap)
        yy = y + 96 + row * 54
        c.ellipse((x + 1, yy + 10, x + 11, yy + 20), fill=(70, 130, 195))
        c.text(x + 24, yy, name, "sans", 25, CREAM_TX)
        c.drawn_text.append(name)
    y += cn_h + 24
    c.text_right(W - M, y - 6, "共 35 家深度合作医疗机构  ·  中新两地覆盖",
                 "sans_b", 21, GOLD_L)
    return y + 52


# ============================================================
# 6. 产品与核心优势 + 收尾金句
# ============================================================
def advantages(y):
    y = section_head(y, "04", ADV_TITLE, ADV_EN)

    glass((M, y, W - M, y + 76), radius=14, alpha=44)
    c.text_center(W / 2, y + 20, BRAND_FULL, "sans_b", 27, CREAM_TX)
    c.drawn_text.append(BRAND_FULL)
    y += 100

    c.glow_text(M, y, ADV_SUB, "song_black", 33, CREAM_TX,
                glow=(190, 222, 255), radius=6)
    c.drawn_text.append(ADV_SUB)
    y += 58
    for item in ADV_ITEMS:
        gold_plus(M + 14, y + 15, r=13)
        c.paragraph(M + 42, y, item, "sans", 26, CREAM_TX, CW - 62, 38)
        y += 50
    y += 14
    c.text(M, y, "年度会员  " + PRICE, "sans", 21, SOFT_TX)
    y += 60

    # 收尾金句：整句单行显示（不折行），卡片收紧，文字水平垂直居中
    qh = 132
    c.rect((M, y, W - M, y + qh), NAVY_BLK, radius=20,
           outline=(120, 170, 220), width=1.5)
    c.glow(W - 120, y + qh / 2, 120, (150, 200, 250), alpha=16)
    qsize = 30
    qw = c.tw(QUOTE, "song_black", qsize)
    assert qw <= CW - 60, "金句无法单行容纳"
    qx = M + (CW - qw) / 2
    qy = y + (qh - qsize * 1.25) / 2 - 4
    c.glow_text(qx, qy, QUOTE, "song_black", qsize, GOLD_TXT,
                glow=(255, 226, 170), radius=8)
    c.drawn_text.append(QUOTE)
    return y + qh + 58


# ============================================================
# 7. 底部：二维码预留 + 品牌落款（联系方式弱化）
# ============================================================
def footer(y):
    """页脚三列等分布局：二维码 / 品牌与电话 / 地址三行。
    三列等宽；二维码正方形居中于第一列；两文字列内容各自垂直居中、
    列内统一左边界；列间淡竖线；留白均匀分布。"""
    H = 300
    c.gradient((0, y, W, y + H), FOOT_BG_A, FOOT_BG_B, vertical=True)
    c.glow(W - 150, y + 40, 260, FOOT_GLOW, alpha=14)

    # ── 统一全宽分隔线 1 ──
    c.line([(M, y + 28), (W - M, y + 28)], FOOT_LINE, 2)

    TOP, BOT = y + 60, y + 266
    BH = BOT - TOP                       # 主体高度 206
    colw, gap = 328, 36                 # 3*328 + 2*36 = 1056 = CW，严格三等分
    c1 = M
    c2 = M + colw + gap
    c3 = M + 2 * (colw + gap)

    # 列间淡竖线，明确三列结构
    for x in (c2 - gap / 2, c3 - gap / 2):
        c.line([(x, TOP + 6), (x, BOT - 6)], FOOT_LINE, 1)

    # ── 列 1：二维码（正方形居中于本列）──
    qs = BH
    qx = c1 + (colw - qs) / 2
    c.rect((qx, TOP, qx + qs, BOT), WHITE, radius=16)
    c.rect((qx + 16, TOP + 16, qx + qs - 16, BOT - 16), QR_INNER,
           radius=8, outline=GOLD_L, width=2)
    ccx, ccy = qx + qs / 2, (TOP + BOT) / 2 - 12
    c.rect((ccx - 8, ccy - 26, ccx + 8, ccy + 26), GOLD, radius=4)
    c.rect((ccx - 26, ccy - 8, ccx + 26, ccy + 8), GOLD, radius=4)
    c.text_center(ccx, BOT - 46, "二维码预留位", "sans_b", 18, GOLD_D)

    # ── 列 2：扫码引导 + 中英文品牌 + 电话（三行垂直居中，行距 62）──
    c.glow_text(c2, TOP + 30, "扫码咨询 · 了解更多", "song_black", 30,
                INK_DEEP, glow=TITLE_GLOW, radius=6)
    c.text(c2, TOP + 92, "狮城医管家  /  LionCare", "sans_b", 25, INK_DEEP)
    c.text(c2, TOP + 154, "专属服务热线  " + TEL, "sans", 20, INK_BODY)
    c.drawn_text.append(TEL)

    # ── 列 3：公司地址三行（垂直居中，行距 44，严格同起点左对齐）──
    addr_lines = [
        "BRIGHTON WELLNESS TECHNOLOGIES PTE. LTD.  ·",
        "808 FRENCH ROAD, #05-155,",
        "KITCHENER COMPLEX, SINGAPORE 200808",
    ]
    assert addr_lines[0] + "  " + addr_lines[1] + " " + addr_lines[2] == ADDR
    ay = TOP + 53
    for ln in addr_lines:
        c.text(c3, ay, ln, "sans", 12, SOFT_TX)
        ay += 44
    c.drawn_text.append(ADDR)

    return y + H


# ============================================================
# 绘制
# ============================================================
y = hero(0)
CONTENT_START = y
warm_bg(CONTENT_START, 5600 - CONTENT_START)
y = why(y)
y = solutions(y)
y = hospitals(y)
y = advantages(y)
y = footer(y)

blob = "\n".join(c.drawn_text)
missing = [t for t in REQUIRED if t not in blob]
missing_sg = [n for n in SG if n not in blob]
missing_cn = [n for n in CN if n not in blob]
print("海报总高度(设计px):", y)
print("绘制文本片段数:", len(c.drawn_text))
print("缺失原文:", missing)
print("缺失新加坡机构:", missing_sg)
print("缺失中国机构:", missing_cn)
assert not missing and not missing_sg and not missing_cn, "内容不完整！"
# 清理结果校验：无「家庭医疗管家」、无多余页脚品牌行、无重复页头标注
assert "家庭医疗管家" not in blob, "仍残留「家庭医疗管家」"
assert "LIONCARE  ·  狮城医管家" not in blob, "底部多余页脚未删除"
assert "LIONCARE  ·  SINGAPORE" not in blob, "页头重复标注未清理"
print("清理校验通过：无「家庭医疗管家」、无底部多余页脚、无重复标注")

out = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                   "狮城医管家_蓝金版海报.png")
im = c.finish(y)
im.save(out, "PNG", optimize=True)
print("已保存:", out, im.size)
