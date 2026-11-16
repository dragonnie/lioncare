#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""狮城医管家 · 广告宣传长图海报（Pillow 直绘 PNG，无 HTML、无生图模型、零积分、无水印）"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from poster_lib import (Canvas, CREAM, CARD, GOLD, GOLD_L, GOLD_D, GOLD_PL,
                        NAVY, NAVY_D, ORANGE, INK, MUTED, WHITE, LINE)

W = 1200
M = 72                      # 左右页边距
CW = W - 2 * M              # 内容宽度 = 1056
c = Canvas(W, 5400, scale=2)

# ============================================================
# 全部原文（逐字来自四张图，用于绘制 + 完整性校验）
# ============================================================
BRAND_CN = "狮城医管家"
BRAND_EN = "LionCare"
BRAND_FULL = "LionCare Family Medical Concierge | 家庭医疗管家"
BRAND_SUB = "家庭医疗管家"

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
# 装饰件
# ============================================================
def section_head(y, num, cn, en, dark=False):
    """板块标题：编号圆徽 + 中文大标 + 英文小标 + 金色分隔线"""
    tc = WHITE if dark else NAVY
    ec = GOLD_PL if dark else GOLD
    lc = GOLD_L if dark else GOLD_PL
    c.ellipse((M, y + 6, M + 58, y + 64), fill=GOLD if not dark else GOLD_L)
    c.text_center(M + 29, y + 13, num, "sans_b", 27, WHITE if not dark else NAVY_D)
    c.text(M + 78, y + 2, cn, "song_black", 50, tc)
    cw = c.tw(cn, "song_black", 50)
    c.text(M + 100 + cw, y + 26, en, "sans_b", 19, ec)
    c.line([(M, y + 82), (W - M, y + 82)], lc, 2)
    return y + 112


def card_base(b, radius=18):
    c.rect(b, WHITE, radius=radius, outline=LINE, width=2)
    # 轻微底部投影
    c.rect((b[0] + 4, b[3] - 2, b[2] + 4, b[3] + 5), (236, 224, 202), radius=radius)


def gold_dot(x, y, r=6):
    c.ellipse((x - r, y - r, x + r, y + r), fill=GOLD)


# ============================================================
# 1. HERO 头部：金棕渐变 + 大标题 + 核心口号
# ============================================================
def hero(y):
    H = 690
    c.gradient((0, y, W, y + H), (203, 163, 103), (150, 101, 56), vertical=True)
    # 柔光晕
    c.glow(W - 120, y + 150, 330, (255, 236, 200), alpha=40)
    c.glow(90, y + 560, 260, (255, 226, 178), alpha=26)
    # 右上装饰：圆环 + 十字
    c.ring(W - 148, y + 168, 116, (255, 255, 255, 90), 3)
    c.ring(W - 148, y + 168, 92, (255, 255, 255, 60), 2)
    c.cross(W - 148, y + 168, 86, 22, (255, 246, 226))
    c.cross(96, y + 470, 54, 14, (255, 240, 214))

    c.text(M, y + 46, "LIONCARE  ·  SINGAPORE", "sans_b", 22, (255, 240, 216))
    c.line([(M, y + 92), (M + 88, y + 92)], WHITE, 3)

    c.text(M, y + 122, BRAND_CN, "song_black", 118, WHITE)
    bw = c.tw(BRAND_CN, "song_black", 118)
    c.text(M + bw + 26, y + 200, BRAND_EN, "sans_b", 40, (255, 236, 200))
    c.text(M + 4, y + 274, BRAND_FULL, "sans_b", 27, (255, 244, 222))
    c.text(M + 4, y + 316, BRAND_SUB + "  ·  LIONCARE  ·  SINGAPORE",
           "sans", 19, (255, 238, 212))

    # 口号：奶油底圆角块，反差吸睛（完整原文，按语义断两行，不重复）
    c.rect((M, y + 386, W - M, y + 556), WHITE, radius=20)
    c.rect((M + 2, y + 402, M + 10, y + 540), GOLD)   # 左侧金线
    _p1, _p2 = SLOGAN_HERO.split("而是", 1)   # 从原文常量切分，保证逐字一致
    sl = [_p1, "而是" + _p2]
    assert "".join(sl) == SLOGAN_HERO
    c.drawn_text.append(SLOGAN_HERO)
    yy = y + 420
    for ln in sl:
        c.text(M + 34, yy, ln, "song_bold", 36, NAVY)
        yy += 56

    c.rect((0, y + H - 66, W, y + H), NAVY_D)
    c.text_center(W / 2, y + H - 52, SYS_TITLE, "song_bold", 33, (255, 236, 200))
    c.drawn_text.append(SYS_TITLE)
    return y + H


# ============================================================
# 2. 为什么需要 LionCare（4 痛点卡片 2×2）
# ============================================================
def why(y):
    c.rect((0, y, W, y + 690), CREAM)
    y = section_head(y, "01", WHY_TITLE, "WHY LIONCARE")
    gap = 22
    cw = (CW - gap) / 2
    # 统一卡片高度（以最长文本计算）
    h = 236
    for i, (t, body) in enumerate(WHY_CARDS):
        col, row = i % 2, i // 2
        x = M + col * (cw + gap)
        yy = y + row * (h + gap)
        card_base((x, yy, x + cw, yy + h))
        c.rect((x, yy, x + cw, yy + 62), NAVY, radius=18)
        c.rect((x, yy + 44, x + cw, yy + 62), NAVY)
        c.cross(x + 38, yy + 31, 24, 7, GOLD_L)
        c.text(x + 64, yy + 12, t, "song_bold", 30, WHITE)
        c.drawn_text.append(t)
        ny = c.paragraph(x + 28, yy + 88, body, "sans", 25, INK, cw - 56, 40)
        assert ny <= yy + h - 12, f"WHY card {i} overflow {ny} > {yy+h-12}"
    return y + 2 * h + gap + 46


# ============================================================
# 3. 四大解决方案（2×2 卡片）
# ============================================================
def solutions(y):
    c.rect((0, y, W, y + 720), (247, 239, 225))
    y = section_head(y, "02", SYS_SUB, "FOUR SOLUTIONS")
    c.text(M, y - 22, "两套医疗体系 · 一站式家庭医疗管理", "song_reg", 24, MUTED)
    y += 24
    gap = 22
    cw = (CW - gap) / 2
    h = 244
    for i, (num, name, svc, val) in enumerate(SYS_CARDS):
        col, row = i % 2, i // 2
        x = M + col * (cw + gap)
        yy = y + row * (h + gap)
        card_base((x, yy, x + cw, yy + h))
        c.rect((x, yy, x + 8, yy + h), GOLD, radius=4)
        c.text(x + 30, yy + 18, num, "song_black", 46, GOLD_L)
        nw = c.tw(num, "song_black", 46)
        c.text(x + 34 + nw, yy + 34, name, "song_black", 34, NAVY)
        c.drawn_text.extend([num, name])
        c.line([(x + 30, yy + 88), (x + cw - 30, yy + 88)], LINE, 2)
        c.paragraph(x + 30, yy + 104, svc, "sans_b", 25, INK, cw - 60, 38)
        c.paragraph(x + 30, yy + 176, val, "sans", 23, MUTED, cw - 60, 36)
    return y + 2 * h + gap + 50


# ============================================================
# 4. 深度合作医疗机构（核心：新加坡 7 + 中国 28，完整罗列）
# ============================================================
def hospitals(y):
    y_start = y
    c.rect((0, y, W, y + 1720), CREAM)
    y = section_head(y, "03", HOSP_TITLE, "DEEP COOPERATIVE MEDICAL INSTITUTIONS")

    # ---- 新加坡：金棕浅底整块，7 条单列，字号大、清晰 ----
    sg_h = 62 + 7 * 56 + 26
    c.rect((M, y, W - M, y + sg_h), (247, 235, 214), radius=20)
    c.rect((M, y, M + 10, y + sg_h), GOLD, radius=5)
    c.text(M + 34, y + 20, "新加坡", "song_black", 36, GOLD_D)
    sw = c.tw("新加坡", "song_black", 36)
    c.text(M + 44 + sw, y + 36, "SINGAPORE  ·  7 家", "sans_b", 21, GOLD)
    c.line([(M + 34, y + 74), (W - M - 34, y + 74)], (222, 198, 160), 2)
    for i, name in enumerate(SG):
        yy = y + 88 + i * 56
        c.ellipse((M + 34, yy + 4, M + 66, yy + 36), fill=WHITE)
        c.text_center(M + 50, yy + 8, f"{i+1:02d}", "sans_b", 19, GOLD_D)
        c.text(M + 84, yy + 2, name, "sans_b", 27, NAVY)
        c.drawn_text.append(name)
    y += sg_h + 30

    # ---- 中国：双栏 28 条 ----
    half = 14
    col_gap = 26
    colw = (CW - col_gap) / 2
    cn_h = 72 + half * 54 + 30
    c.rect((M, y, W - M, y + cn_h), WHITE, radius=20, outline=LINE, width=2)
    c.rect((M, y, M + 10, y + cn_h), NAVY, radius=5)
    c.text(M + 34, y + 20, "中国", "song_black", 36, NAVY)
    nw = c.tw("中国", "song_black", 36)
    c.text(M + 44 + nw, y + 36, "CHINA  ·  28 家", "sans_b", 21, GOLD)
    c.line([(M + 34, y + 74), (W - M - 34, y + 74)], LINE, 2)
    c.line([(M + colw + col_gap / 2, y + 92),
            (M + colw + col_gap / 2, y + cn_h - 26)], LINE, 2)
    for i, name in enumerate(CN):
        col, row = i // half, i % half
        x = M + 30 + col * (colw + col_gap)
        yy = y + 92 + row * 54
        gold_dot(x + 6, yy + 15, 5)
        c.text(x + 24, yy, name, "sans", 25, INK)
        c.drawn_text.append(name)
    y += cn_h + 22

    c.text_right(W - M, y - 4, "共 35 家深度合作医疗机构  ·  中新两地覆盖",
                 "sans_b", 21, GOLD_D)
    return max(y + 46, y_start + 1720)


# ============================================================
# 5. 产品与核心优势 + 收尾金句
# ============================================================
def advantages(y):
    c.rect((0, y, W, y + 1000), (247, 239, 225))
    y = section_head(y, "04", ADV_TITLE, ADV_EN)

    c.rect((M, y, W - M, y + 74), NAVY, radius=14)
    c.text_center(W / 2, y + 20, BRAND_FULL, "sans_b", 26, (255, 236, 200))
    c.drawn_text.append(BRAND_FULL)
    y += 96

    c.text(M, y, ADV_SUB, "song_bold", 32, GOLD_D)
    c.drawn_text.append(ADV_SUB)
    y += 56
    for item in ADV_ITEMS:
        c.cross(M + 12, y + 15, 15, 5, GOLD)
        c.paragraph(M + 40, y, item, "sans", 26, INK, CW - 60, 38)
        y += 50
    # 价格：弱化为小字（用户要求不突出）
    y += 12
    c.text(M, y, "年度会员  " + PRICE, "sans", 21, MUTED)
    c.drawn_text.append(PRICE)
    y += 58

    # 收尾金句：深蓝大色块反白，广告记忆点
    qh = 210
    c.rect((M, y, W - M, y + qh), NAVY, radius=20)
    c.cross(M + 52, y + 48, 40, 12, GOLD_L)
    _q1, _q2 = QUOTE.split("而是", 1)   # 语义断行，避免拆词
    ql = [_q1, "而是" + _q2]
    assert "".join(ql) == QUOTE
    c.drawn_text.append(QUOTE)
    yy = y + 88
    for ln in ql:
        c.text(M + 50, yy, ln, "song_black", 40, WHITE)
        yy += 58
    return y + qh + 54


# ============================================================
# 6. 底部：二维码预留 + 品牌落款（联系方式弱化）
# ============================================================
def footer(y):
    c.rect((0, y, W, y + 360), NAVY_D)
    c.glow(W - 150, y + 40, 240, (176, 141, 87), alpha=30)
    # 二维码预留框
    qx, qy, qs = M, y + 58, 210
    c.rect((qx, qy, qx + qs, qy + qs), WHITE, radius=16)
    c.rect((qx + 14, qy + 14, qx + qs - 14, qy + qs - 14), CREAM,
           radius=8, outline=GOLD_L, width=2)
    c.cross(qx + qs / 2, qy + qs / 2, 58, 16, GOLD_L)
    c.text_center(qx + qs / 2, qy + qs - 48, "二维码预留位", "sans_b", 18, GOLD_D)

    tx = qx + qs + 46
    c.text(tx, y + 62, "扫码咨询 · 了解更多", "song_bold", 34, (255, 236, 200))
    c.text(tx, y + 118, "狮城医管家  /  LionCare", "sans_b", 25, WHITE)
    c.text(tx, y + 158, BRAND_SUB + "  ·  " + BRAND_EN, "sans", 20, (214, 198, 172))
    c.line([(tx, y + 200), (W - M, y + 200)], (86, 108, 130), 2)
    c.text(tx, y + 214, "专属服务热线  " + TEL, "sans", 20, (206, 192, 168))
    c.drawn_text.append(TEL)
    c.paragraph(tx, y + 248, ADDR, "sans", 15, (170, 164, 152), W - M - tx, 24)
    c.drawn_text.append(ADDR)

    c.line([(M, y + 322), (W - M, y + 322)], (86, 108, 130), 2)
    c.text_center(W / 2, y + 332,
                  "LIONCARE  ·  狮城医管家  ·  家庭医疗管家",
                  "sans_b", 17, (180, 166, 140))
    return y + 360


# ============================================================
# 绘制 + 校验
# ============================================================
y = 0
y = hero(y)
y = why(y)
y = solutions(y)
y = hospitals(y)
y = advantages(y)
y = footer(y)

# 完整性校验：所有原文必须已被绘制（不总结、不截断）
blob = "\n".join(c.drawn_text)
missing = [t for t in REQUIRED if t not in blob]
# 机构名逐条精确校验
missing_sg = [n for n in SG if n not in blob]
missing_cn = [n for n in CN if n not in blob]
print("海报总高度(设计px):", y)
print("绘制文本片段数:", len(c.drawn_text))
print("缺失原文:", missing)
print("缺失新加坡机构:", missing_sg)
print("缺失中国机构:", missing_cn)
assert not missing and not missing_sg and not missing_cn, "内容不完整！"

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "狮城医管家_宣传海报.png")
im = c.finish(y)
im.save(out, "PNG", optimize=True)
print("已保存:", out, im.size)
