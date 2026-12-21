"""Gera texturas procedurais de pedras (referência visual) para o protótipo do site EP Stone."""
import sys, numpy as np
from PIL import Image, ImageFilter

W, H = 1600, 800
OUT = sys.argv[1]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
xn, yn = xx / W, yy / W  # mesma escala nos dois eixos


def grid(rng, gw, gh, mode=Image.BICUBIC, size=(W, H)):
    a = rng.random((gh, gw)).astype(np.float32)
    im = Image.fromarray(a, mode='F').resize(size, mode)
    return np.asarray(im, np.float32)


def cells(rng, gw, gh, warp, wx, wy):
    a = rng.random((gh + 2, gw + 2)).astype(np.float32)
    u = np.clip(((xx / W) + wx * warp) * gw, 0, gw + 1).astype(int)
    v = np.clip(((yy / H) + wy * warp) * gh, 0, gh + 1).astype(int)
    return a[v, u]


def fbm(rng, base=4, oct=6, aspect=1.0, gain=0.5):
    acc = np.zeros((H, W), np.float32); amp = 1; tot = 0
    for o in range(oct):
        gw = max(2, int(base * 2 ** o * aspect)); gh = max(2, int(base * 2 ** o / 2))
        acc += grid(rng, gw, gh) * amp; tot += amp; amp *= gain
    return acc / tot


def hexrgb(h):
    h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32)


def mix(a, b, t):
    t = t[..., None]; return a * (1 - t) + b * t


def veins(rng, ang, freq, warp, sharp, thick=1.0, oct=6):
    n = fbm(rng, 2, 5) + (fbm(rng, 12, 3) - 0.5) * 0.04
    c, s = np.cos(ang), np.sin(ang)
    u = (xn * c + yn * s)
    v = np.abs(np.sin((u * freq + n * warp) * np.pi))
    return np.clip(1 - v / (0.02 * thick + 1e-4), 0, 1) ** sharp


def marble(rng, base, cloud, vein_sets, cloud_amt=0.25):
    img = np.broadcast_to(hexrgb(base), (H, W, 3)).copy()
    cl = fbm(rng, 3, 6)
    img = mix(img, hexrgb(cloud), np.clip((cl - 0.45) * 2.2, 0, 1) * cloud_amt)
    for col, ang, freq, warp, thick, alpha in vein_sets:
        vv = veins(rng, ang, freq, warp, 1.2, thick)
        soft = np.asarray(Image.fromarray((vv * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)), np.float32) / 255
        img = mix(img, hexrgb(col), np.clip(soft * 0.5 * alpha, 0, 1))
        img = mix(img, hexrgb(col), vv * alpha)
    return img


def granite(rng, minerals, grain=220, fine=0.08):
    # minerals: list of (hex, weight)
    img = np.zeros((H, W, 3), np.float32)
    fields = []
    wx = fbm(rng, max(6, grain // 3), 3) - 0.5; wy = fbm(rng, max(6, grain // 3), 3) - 0.5
    wx2 = fbm(rng, 3, 4) - 0.5; wy2 = fbm(rng, 3, 4) - 0.5
    for i, _ in enumerate(minerals):
        g = cells(rng, grain, grain // 2, 3.0 / grain, wx, wy) * 0.8 + grid(rng, grain * 2, grain, Image.BILINEAR) * 0.2
        g = g * (1 + (wx2 * (i % 2 * 2 - 1)) * 0.6)
        fields.append(g * minerals[i][1])
    idx = np.argmax(np.stack(fields), 0)
    for i, (h, _) in enumerate(minerals):
        img[idx == i] = hexrgb(h)
    img = np.asarray(Image.fromarray(img.astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)), np.float32)
    f = grid(rng, W // 2, H // 2, Image.BILINEAR) - 0.5
    img *= (1 + f[..., None] * fine * 2)
    big = fbm(rng, 3, 4) - 0.5
    img *= (1 + big[..., None] * 0.12)
    return img


def speck(rng, base, dots, density=0.04, size=1.0, veinset=None):
    img = np.broadcast_to(hexrgb(base), (H, W, 3)).copy()
    cl = fbm(rng, 4, 5) - 0.5
    img *= (1 + cl[..., None] * 0.05)
    for col, dens in dots:
        g = grid(rng, int(W / (2.5 * size)), int(H / (2.5 * size)), Image.NEAREST)
        m = (g > 1 - dens * density / 0.04 * 0.04).astype(np.float32)
        m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)), np.float32) / 255
        img = mix(img, hexrgb(col), m * 0.9)
    if veinset:
        for col, ang, freq, warp, thick, alpha in veinset:
            vv = veins(rng, ang, freq, warp, 1.0, thick)
            soft = np.asarray(Image.fromarray((vv * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4)), np.float32) / 255
            img = mix(img, hexrgb(col), np.clip(soft * 0.6 * alpha, 0, 1))
            img = mix(img, hexrgb(col), vv * alpha * 0.9)
    return img


def bands(rng, cols, ang=0.08, stretch=6, veinset=None, chunk=False):
    # quartzito: faixas alongadas com cores em degradê
    n = fbm(rng, 2, 7, aspect=1 / stretch)
    c, s = np.cos(ang), np.sin(ang)
    v = (-xn * s + yn * c) * 3 + n * 1.6
    if chunk:
        wx = fbm(rng, 4, 5) - 0.5; wy = fbm(rng, 4, 5) - 0.5
        v += (cells(rng, 12, 6, 0.35, wx, wy) - 0.5) * 1.2
    t = (v - v.min()) / np.ptp(v)
    t = t * 2.3
    t = np.abs(((t % 2) + 2) % 2 - 1) * (len(cols) - 1)  # ping-pong, sem degrau
    streak = fbm(rng, 2, 8, aspect=1 / (stretch * 2), gain=0.75) - 0.5
    i0 = np.floor(t).astype(int); fr = t - i0
    pal = np.stack([hexrgb(c_) for c_ in cols])
    img = pal[i0] * (1 - fr[..., None]) + pal[np.minimum(i0 + 1, len(cols) - 1)] * fr[..., None]
    fine = fbm(rng, 40, 3) - 0.5
    img *= (1 + fine[..., None] * 0.06 + streak[..., None] * 0.25)
    if veinset:
        for col, a2, freq, warp, thick, alpha in veinset:
            vv = veins(rng, a2, freq, warp, 1.0, thick)
            img = mix(img, hexrgb(col), vv * alpha)
    return img


P = np.pi
STONES = {
    # Básica (granitos)
    'branco-itaunas': lambda r: granite(r, [('#E9E4DA', 1.0), ('#D8D0C2', .8), ('#B7AC9C', .55), ('#7F766B', .35), ('#C9B9A0', .5)], 130),
    'branco-dallas': lambda r: granite(r, [('#ECEAE6', 1.0), ('#D9D7D2', .7), ('#3A3836', .5), ('#8C8883', .45)], 120),
    'branco-siena': lambda r: granite(r, [('#EEE9E1', 1.0), ('#E2DBCF', .85), ('#C8BCA9', .45), ('#9A8F80', .3)], 150),
    'cinza-corumba': lambda r: granite(r, [('#8F8D8A', 1.0), ('#6E6C69', .9), ('#B5B3AF', .7), ('#2E2D2C', .5)], 140),
    'preto-sao-gabriel': lambda r: granite(r, [('#1C1C1D', 1.0), ('#2B2B2D', .9), ('#4A4A4C', .45), ('#77777A', .22)], 150),
    'verde-ubatuba': lambda r: granite(r, [('#1D241F', 1.0), ('#2E3A31', .85), ('#4B5A47', .5), ('#121413', .6), ('#7C7A5A', .2)], 130),
    'amarelo-ornamental': lambda r: granite(r, [('#D8C29C', 1.0), ('#C6A97A', .85), ('#EDE1C8', .6), ('#6E5A45', .4), ('#9B8466', .4)], 150),
    # Quartzo
    'quartzo-branco-stellar': lambda r: speck(r, '#F4F3F0', [('#D9D7D3', 1.0), ('#BFBAB2', .4), ('#FFFFFF', .6)], .05, .6),
    'quartzo-cinza-concreto': lambda r: speck(r, '#9C9A96', [('#86847F', 1.2), ('#B4B2AD', 1.0), ('#6E6C68', .4)], .07, .8),
    'quartzo-calacatta-gold': lambda r: speck(r, '#F5F3EE', [('#E6E3DC', .6)], .03, .6,
                                              [('#9A8A70', .55, 1.6, 1.4, 2.4, .7), ('#C7B48A', .9, 2.6, 2.0, 1.2, .5), ('#B9B2A6', 1.2, 3.8, 2.2, .7, .4)]),
    'quartzo-preto-stellar': lambda r: speck(r, '#151516', [('#2A2A2C', 1.0), ('#C9C3B5', .25), ('#8F8A80', .3)], .05, .5),
    # Exóticos (quartzitos e mármores)
    'taj-mahal': lambda r: bands(r, ['#EDE5D6', '#E3D6BF', '#D9C6A5', '#EFE8DB', '#CDB592'], .1, 7,
                                 [('#B79C74', .12, 1.4, 1.2, .8, .35)]),
    'patagonia': lambda r: granite(r, [('#F1EBDF', 1.0), ('#E2D6BE', .85), ('#A8875E', .55), ('#2A2522', .5), ('#C9A77A', .5), ('#F7F4EE', .7)], 34, .12),
    'azul-macaubas': lambda r: bands(r, ['#2F5B86', '#5D87B0', '#9DB9D3', '#E3ECF2', '#3E6E9A', '#22476D'], .05, 9),
    'perla-venata': lambda r: bands(r, ['#E7E6E3', '#CFCDC8', '#F1F0EE', '#B9B6B0', '#DEDCD8'], -.06, 8,
                                    [('#6F6C67', -.05, 3.5, 1.0, .5, .6)]),
    'cristallo': lambda r: bands(r, ['#F2F1EC', '#DCE3DC', '#C9D5CB', '#F7F6F2', '#B8C6BB'], .2, 2.5, chunk=True),
    'calacatta-oro': lambda r: marble(r, '#F3F0EA', '#E5DED2',
                                      [('#8A8174', .9, 1.3, 1.4, 3.2, .7), ('#6E665B', .95, 1.3, 1.4, 1.0, .8), ('#B49A6A', .7, 2.2, 2.2, 1.4, .55), ('#A39C90', 1.3, 3.4, 2.0, .8, .45), ('#BDB6AA', .4, 5.0, 2.5, .5, .35)]),
    # lista oficial dez/2026
    'cinza-castelo': lambda r: granite(r, [('#B9B7B2', 1.0), ('#9E9C97', .9), ('#D6D4CF', .7), ('#4A4845', .4)], 130),
    'ocre-itabira': lambda r: granite(r, [('#C9A56A', 1.0), ('#B58C52', .85), ('#E0C694', .6), ('#5E4A33', .35), ('#8E6E45', .4)], 120),
    'preto-via-lactea': lambda r: marble(r, '#151515', '#2A2A2A', [('#D9D6D0', .8, 1.2, 3.2, 3.5, .55), ('#F0EEEA', 1.4, 2.0, 3.6, 1.5, .5), ('#8F8C86', .3, 3.0, 2.5, .8, .4)], .4),
    'verde-perola': lambda r: granite(r, [('#3E4A44', 1.0), ('#56635C', .85), ('#26302B', .7), ('#8A978E', .35), ('#6F8478', .3)], 70),
    'bege-bahia': lambda r: granite(r, [('#D9C7A6', 1.0), ('#CDB896', .9), ('#E6D8BD', .7), ('#B39C78', .45)], 170),
    'quartzo-branco-zeus': lambda r: speck(r, '#FAFAF8', [('#EFEFEC', .5)], .02, .5),
    'quartzo-cinza-kensho': lambda r: speck(r, '#8E8C88', [('#7A7874', 1.1), ('#A8A6A1', 1.0), ('#5F5D5A', .3)], .06, .7),
    'quartzo-calacatta': lambda r: speck(r, '#F6F5F2', [('#E8E6E1', .5)], .02, .5,
                                         [('#8D8A86', .8, 1.5, 1.3, 2.6, .75), ('#ABA8A3', 1.1, 2.6, 2.0, 1.2, .5), ('#C2BFBA', .5, 3.6, 2.2, .6, .4)]),
    'bianco-superiore': lambda r: bands(r, ['#F2F1EE', '#E7E6E2', '#F7F6F4', '#DEDCD8'], -.04, 10,
                                        [('#7E7B76', 1.6, 4.0, .7, .6, .7), ('#A19E99', 1.5, 6.0, .9, .4, .5)]),
    'branco-parana': lambda r: marble(r, '#EAE8E3', '#D8D5CF', [('#3A3936', .3, 1.4, 2.8, 2.2, .75), ('#6E6C68', .2, 2.2, 3.2, 1.2, .55), ('#9C9A95', .6, 3.4, 2.4, .7, .4)], .3),
    'macchia-oro': lambda r: bands(r, ['#C99A4E', '#8A5E2E', '#E8D2A2', '#5A3E22', '#D9B472', '#F2E6C8'], .4, 4, [('#4A3018', 1.9, 2.5, 1.8, .8, .5)]),
}

if __name__ == '__main__':
    only = sys.argv[2:] or list(STONES)
    for i, k in enumerate(STONES):
        if k not in only: continue
        rng = np.random.default_rng(1000 + i)
        img = np.clip(STONES[k](rng), 0, 255).astype(np.uint8)
        Image.fromarray(img).save(f'{OUT}/{k}.jpg', quality=85)
        print(k)
