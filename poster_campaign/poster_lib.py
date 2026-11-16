#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Pillow 海报绘制基础库：温馨金棕 × 深蓝墨配色，流式区块布局，自动换行，保证零溢出。"""
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageFilter
import os

SONGTI = "/System/Library/Fonts/Supplemental/Songti.ttc"
HIRAGINO = "/System/Library/Fonts/Hiragino Sans GB.ttc"
FD = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts")

FONTS = {
    "song_black": (SONGTI, 0),   # Songti SC Black
    "song_bold":  (SONGTI, 1),   # Songti SC Bold
    "song_reg":   (SONGTI, 6),   # Songti SC Regular
    "sans":       (HIRAGINO, 0), # Hiragino Sans GB W3
    "sans_b":     (HIRAGINO, 2), # Hiragino Sans GB W6
    # 开源书法/广告标题字体
    "brush":      (os.path.join(FD, "ZhiMangXing-Regular.ttf"), None),
    "brush_kai":  (os.path.join(FD, "MaShanZheng-Regular.ttf"), None),
    "display":    (os.path.join(FD, "ZCOOLQingKeHuangYou-Regular.ttf"), None),
    "serif":      (os.path.join(FD, "ZCOOLXiaoWei-Regular.ttf"), None),
}

# 温馨配色（取自四张原图）
CREAM   = (251, 246, 236)
CARD    = (255, 252, 246)
GOLD    = (176, 141, 87)
GOLD_L  = (224, 184, 116)
GOLD_D  = (138, 94, 52)
GOLD_PL = (240, 224, 198)
NAVY    = (35, 65, 92)
NAVY_D  = (24, 46, 68)
ORANGE  = (232, 138, 58)
INK     = (62, 52, 42)
MUTED   = (126, 110, 92)
WHITE   = (255, 255, 255)
LINE    = (232, 216, 190)

# 广告版深色暖调
WARM_HI  = (176, 111, 58)
WARM_MID = (118, 71, 40)
WARM_LOW = (62, 37, 24)
CREAM_TX = (255, 246, 230)
SOFT_TX  = (236, 214, 184)
GLASS    = (255, 246, 230, 30)


def mix(c1, c2, t):
    """两色线性混合"""
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))


class Canvas:
    def __init__(self, w, h_max, scale=2, bg=CREAM):
        self.w = w
        self.h_max = h_max
        self.s = scale
        self.im = Image.new("RGB", (w * scale, h_max * scale), bg)
        self.d = ImageDraw.Draw(self.im)
        self._fc = {}
        self.drawn_text = []          # 记录全部原文（用于完整性校验）

    # ---------- 基础 ----------
    def font(self, key, size):
        k = (key, size)
        if k not in self._fc:
            path, idx = FONTS[key]
            if idx is None:
                self._fc[k] = ImageFont.truetype(path, size * self.s)
            else:
                self._fc[k] = ImageFont.truetype(path, size * self.s, index=idx)
        return self._fc[k]

    def px(self, v):
        return int(round(v * self.s))

    def box(self, b):
        return tuple(self.px(v) for v in b)

    def tw(self, text, key, size):
        """返回设计坐标下的文字宽度"""
        return self.d.textlength(text, font=self.font(key, size)) / self.s

    def text(self, x, y, s, key, size, fill=INK, anchor=None):
        f = self.font(key, size)
        self.d.text((self.px(x), self.px(y)), s, font=f, fill=fill,
                    anchor=anchor)
        self.drawn_text.append(s)

    def text_center(self, cx, y, s, key, size, fill=INK):
        f = self.font(key, size)
        self.d.text((self.px(cx), self.px(y)), s, font=f, fill=fill,
                    anchor="ma")
        self.drawn_text.append(s)

    def text_right(self, rx, y, s, key, size, fill=INK):
        f = self.font(key, size)
        self.d.text((self.px(rx), self.px(y)), s, font=f, fill=fill,
                    anchor="ra")
        self.drawn_text.append(s)

    # ---------- 图形 ----------
    def rect(self, b, fill, radius=0, outline=None, width=1):
        b = self.box(b)
        if radius:
            self.d.rounded_rectangle(b, radius=self.px(radius), fill=fill,
                                     outline=outline, width=self.px(width))
        else:
            self.d.rectangle(b, fill=fill, outline=outline, width=self.px(width))

    def line(self, pts, fill, width=1):
        self.d.line([(self.px(x), self.px(y)) for x, y in pts],
                    fill=fill, width=self.px(width))

    def ellipse(self, b, fill=None, outline=None, width=1):
        self.d.ellipse(self.box(b), fill=fill, outline=outline,
                       width=self.px(width))

    def gradient(self, b, c1, c2, vertical=True):
        """逐行线性渐变"""
        x0, y0, x1, y1 = b
        n = (y1 - y0) if vertical else (x1 - x0)
        n = max(1, self.px(n))
        X0, Y0, X1, Y1 = self.box(b)
        for i in range(n):
            t = i / max(1, n - 1)
            c = tuple(int(c1[j] + (c2[j] - c1[j]) * t) for j in range(3))
            if vertical:
                self.d.line([(X0, Y0 + i), (X1, Y0 + i)], fill=c)
            else:
                self.d.line([(X0 + i, Y0), (X0 + i, Y1)], fill=c)

    def glow(self, cx, cy, r, color, alpha=26):
        """柔光晕：局部叠加半透明同心圆"""
        b = (cx - r, cy - r, cx + r, cy + r)
        pcx, pcy = self.px(cx), self.px(cy)
        def _f(od, size, patch, off):
            ox, oy = off  # 裁剪区左上角在整幅画布中的像素坐标
            lx, ly = pcx - ox, pcy - oy
            steps = 26
            for i in range(steps, 0, -1):
                rr = self.px(r) * i / steps
                a = int(alpha * (1 - i / steps) ** 1.5)
                od.ellipse((lx - rr, ly - rr, lx + rr, ly + rr),
                           fill=(*color, max(0, a)))
        self._composite_local(b, _f)

    def cross(self, cx, cy, size, thick, fill):
        """医疗十字装饰"""
        s, t = size, thick
        self.rect((cx - t / 2, cy - s / 2, cx + t / 2, cy + s / 2), fill, radius=t / 2)
        self.rect((cx - s / 2, cy - t / 2, cx + s / 2, cy + t / 2), fill, radius=t / 2)

    def ring(self, cx, cy, r, fill, width):
        self.ellipse((cx - r, cy - r, cx + r, cy + r), outline=fill, width=width)

    # ---------- 排版 ----------
    @staticmethod
    def _tokens(s):
        """中英混排分词：英文/数字连成词，中文逐字，空白单独保留"""
        out, buf = [], ""
        for ch in s:
            if ch.isascii() and (ch.isalnum() or ch in ".'&-/()|,+$*%"):
                buf += ch
            else:
                if buf:
                    out.append(buf); buf = ""
                out.append(ch)
        if buf:
            out.append(buf)
        return out

    # 中文排版避头尾：不允许出现在行首/行尾的字符
    NO_LINE_START = set("、，。？！；：）」』】>%,.;:?!)]}")
    NO_LINE_END = set("（「『【<([{")

    def wrap(self, text, key, size, max_w):
        """按像素宽度自动换行，含中文避头尾规则，保留原文不截断"""
        lines, cur = [], ""
        for tk in self._tokens(text):
            trial = cur + tk
            if cur and self.tw(trial, key, size) > max_w:
                # 行首标点：挤回上一行（允许极轻微超出）
                if tk in self.NO_LINE_START:
                    cur += tk
                    lines.append(cur.rstrip())
                    cur = ""
                    continue
                # 行尾开括号：移到下一行
                if cur and cur[-1] in self.NO_LINE_END:
                    moved = cur[-1]
                    lines.append(cur[:-1].rstrip())
                    cur = moved + tk
                    continue
                lines.append(cur.rstrip())
                cur = "" if tk == " " else tk
            else:
                cur = trial
        if cur.strip():
            lines.append(cur.rstrip())
        return lines or [""]

    def paragraph(self, x, y, text, key, size, fill, max_w, lh,
                  record=True):
        """绘制自动换行段落，返回结束 y"""
        lines = self.wrap(text, key, size, max_w)
        if record:
            self.drawn_text.append(text)   # 记录完整原文用于校验
        for i, ln in enumerate(lines):
            self.text(x, y + i * lh, ln, key, size, fill)
        return y + len(lines) * lh

    # ---------- 广告视觉增强 ----------
    def photo(self, path, b, darken=0.0, blur=0):
        """把实景照片裁切铺进矩形区域，可压暗/虚化"""
        x0, y0, x1, y1 = b
        W = self.px(x1 - x0); H = self.px(y1 - y0)
        src = Image.open(path).convert("RGB")
        fit = ImageOps.fit(src, (W, H), method=Image.Resampling.LANCZOS,
                          centering=(0.5, 0.42))
        if blur:
            fit = fit.filter(ImageFilter.GaussianBlur(self.px(blur)))
        if darken:
            ov = Image.new("RGB", (W, H), (40, 22, 12))
            fit = Image.blend(fit, ov, darken)
        self.im.paste(fit, (self.px(x0), self.px(y0)))
        self.d = ImageDraw.Draw(self.im)

    def _composite_local(self, b, fn):
        """只在 b 区域内做半透明合成，避免全画布拷贝；自动裁剪到画布边界"""
        x0, y0, x1, y1 = self.box(b)
        cx0, cy0 = max(0, x0), max(0, y0)
        cx1, cy1 = min(self.im.width, x1), min(self.im.height, y1)
        if cx1 <= cx0 or cy1 <= cy0:
            return
        patch = self.im.crop((cx0, cy0, cx1, cy1)).convert("RGBA")
        ov = Image.new("RGBA", patch.size, (0, 0, 0, 0))
        fn(ImageDraw.Draw(ov), ov.size, patch, (cx0, cy0))
        out = Image.alpha_composite(patch, ov).convert("RGB")
        self.im.paste(out, (cx0, cy0))
        self.d = ImageDraw.Draw(self.im)

    def tint(self, b, color, alpha):
        """在区域叠加半透明色层"""
        def _f(od, size, patch, off):
            od.rectangle((0, 0, size[0], size[1]), fill=(*color, alpha))
        self._composite_local(b, _f)

    def fade_v(self, b, color, a0, a1, steps=60):
        """竖向渐变色层，用于照片与内容区自然过渡"""
        def _f(od, size, patch, off):
            Hh = size[1]
            for i in range(steps):
                a = int(a0 + (a1 - a0) * i / (steps - 1))
                ya = int(Hh * i / steps)
                yb = int(Hh * (i + 1) / steps)
                od.rectangle((0, ya, size[0], yb + 1), fill=(*color, max(0, a)))
        self._composite_local(b, _f)

    def glow_text(self, x, y, s, key, size, fill=WHITE,
                  glow=(255, 214, 150), radius=12, stroke=0, stroke_fill=None):
        """带光晕的标题文字（书法大标题专用）——局部合成"""
        f = self.font(key, size)
        wpx = self.d.textlength(s, font=f)
        pad = self.px(size)
        bx0 = int(self.px(x) - pad)
        by0 = int(self.px(y) - pad)
        bx1 = int(self.px(x) + wpx + pad)
        by1 = int(self.px(y) + self.px(size * 1.6) + pad)
        bx0, by0 = max(0, bx0), max(0, by0)
        bx1 = min(self.im.width, bx1); by1 = min(self.im.height, by1)
        if bx1 <= bx0 or by1 <= by0:
            return
        patch = self.im.crop((bx0, by0, bx1, by1)).convert("RGBA")
        ov = Image.new("RGBA", patch.size, (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        lx, ly = self.px(x) - bx0, self.px(y) - by0
        for i in range(radius, 0, -1):
            a = int(11 * (1 - i / radius) ** 2) + 2
            od.text((lx, ly), s, font=f, fill=(*glow, a),
                    stroke_width=self.px(i * 0.5),
                    stroke_fill=(*glow, a))
        out = Image.alpha_composite(patch, ov).convert("RGB")
        self.im.paste(out, (bx0, by0))
        self.d = ImageDraw.Draw(self.im)
        kw = {}
        if stroke:
            kw = dict(stroke_width=self.px(stroke),
                      stroke_fill=stroke_fill or fill)
        self.d.text((self.px(x), self.px(y)), s, font=f, fill=fill, **kw)
        self.drawn_text.append(s)

    def glass_card(self, b, radius=18, alpha=34, border=None, bw=2):
        """半透明玻璃卡片（叠在照片/暖色背景上）"""
        x0, y0, x1, y1 = b
        def _f(od, size, patch, off):
            od.rounded_rectangle((0, 0, size[0] - 1, size[1] - 1),
                                 radius=self.px(radius),
                                 fill=GLASS[:3] + (alpha,))
        self._composite_local(b, _f)
        if border:
            self.d.rounded_rectangle(self.box(b), radius=self.px(radius),
                                     outline=border, width=self.px(bw))

    def launch_badge(self, cx, cy, r=76):
        """金色圆形「首发」徽章（替换页头圆形加号）"""
        self.glow(cx, cy, r * 1.9, (255, 214, 140), alpha=38)
        # 在局部小画布上做金属渐变圆盘
        R = self.px(r)
        disc = Image.new("RGBA", (2 * R, 2 * R), (0, 0, 0, 0))
        dd = ImageDraw.Draw(disc)
        steps = 120
        for i in range(steps):
            t = i / (steps - 1)
            col = mix((255, 238, 192), (168, 112, 46), t)
            yy = int(2 * R * i / steps)
            dd.rectangle((0, yy, 2 * R, int(2 * R * (i + 1) / steps) + 2),
                         fill=(*col, 255))
        # 圆形遮罩
        m = Image.new("L", (2 * R, 2 * R), 0)
        ImageDraw.Draw(m).ellipse((0, 0, 2 * R, 2 * R), fill=255)
        disc.putalpha(m)
        self.im.paste(disc, (self.px(cx) - R, self.px(cy) - R), disc)
        self.d = ImageDraw.Draw(self.im)
        # 双环 + 文字
        self.ring(cx, cy, r - 7, (255, 248, 220), 2.5)
        self.ring(cx, cy, r - 14, (146, 92, 38), 1.5)
        self.text_center(cx, cy - 38, "首发", "song_black", 46, (84, 50, 18))
        self.line([(cx - 22, cy + 16), (cx + 22, cy + 16)], (146, 92, 38), 2)
        self.text_center(cx, cy + 24, "LIONCARE", "sans_b", 12, (112, 68, 26))

    def finish(self, height):
        """裁剪到实际高度并保存"""
        self.im = self.im.crop((0, 0, self.w * self.s, self.px(height)))
        return self.im
