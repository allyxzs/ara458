#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460) do ARA 458 Trama.

Desenha o tear do exemplo com PIL: urdidura de fios verticais nas 7
cores da paleta, tecido listrado já tramado, lançadeira atravessando
(no GIF), franja, pedais, novelos e a ficha de papel com as contas
reais da demo (saúde 58,0/100, 15 achados). Determinístico.
"""

import math
import os

from PIL import Image, ImageDraw, ImageFont

LARGURA, ALTURA = 820, 460
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
FONTES = "/usr/share/fonts/truetype/dejavu"

PALETA = [
    (36, 52, 71),     # --cor-tinta  #243447
    (179, 64, 42),    # --cor-linha  #b3402a
    (77, 124, 95),    # --cor-erva   #4d7c5f
    (217, 164, 65),   # --cor-sol    #d9a441
    (62, 109, 156),   # --cor-ceu    #3e6d9c
    (246, 239, 227),  # --cor-papel  #f6efe3
    (122, 77, 143),   # --cor-roxo-esquecido #7a4d8f
]
MADEIRA = (122, 82, 48)
MADEIRA_CLARA = (150, 104, 58)
MADEIRA_ESCURA = (93, 61, 32)
TINTA = (61, 44, 28)


def fonte(nome, tamanho):
    return ImageFont.truetype(os.path.join(FONTES, nome), tamanho)


def viga(d, x0, y0, x1, y1):
    d.rounded_rectangle([x0, y0, x1, y1], radius=5, fill=MADEIRA,
                        outline=MADEIRA_ESCURA, width=2)
    d.line([x0 + 4, y0 + 3, x1 - 4, y0 + 3], fill=MADEIRA_CLARA, width=3)
    for i in range(3):
        y = y0 + 8 + i * 6
        pontos = [(x, y + math.sin(x / 57 + i) * 1.6)
                  for x in range(x0 + 10, x1 - 8, 14)]
        d.line(pontos, fill=(104, 67, 31), width=1)


def montante(d, x0, y0, x1, y1):
    d.rounded_rectangle([x0, y0, x1, y1], radius=4, fill=(138, 95, 54),
                        outline=MADEIRA_ESCURA, width=2)
    for i in range(3):
        x = x0 + 6 + i * 7
        pontos = [(x + math.sin(y / 63 + i) * 1.4, y)
                  for y in range(y0 + 12, y1 - 10, 16)]
        d.line(pontos, fill=(111, 74, 38), width=1)


def lancadeira(base, x, y, angulo=-3):
    img = Image.new("RGBA", (236, 52), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.polygon([(2, 26), (34, 8), (202, 8), (234, 26), (202, 44), (34, 44)],
              fill=MADEIRA_ESCURA, outline=(51, 32, 14))
    d.line([(36, 12), (200, 12)], fill=MADEIRA_CLARA, width=3)
    d.rounded_rectangle([56, 15, 180, 37], radius=11, fill=(51, 32, 14))
    for i in range(14):
        bx = 66 + i * 8
        d.line([bx, 18, bx + 3, 34],
               fill=(179, 64, 42) if i % 2 else (147, 51, 31), width=5)
    d.ellipse([224, 22, 232, 30], fill=(51, 32, 14))
    girada = img.rotate(angulo, expand=True, resample=Image.BICUBIC)
    base.paste(girada, (int(x), int(y)), girada)


def novelo(d, cx, cy, raio, cor):
    d.ellipse([cx - raio, cy - raio, cx + raio, cy + raio], fill=cor,
              outline=tuple(max(0, c - 45) for c in cor), width=2)
    escura = tuple(max(0, c - 55) for c in cor)
    clara = tuple(min(255, c + 38) for c in cor)
    # Fios enrolados: cordas atravessando a bola em ângulos variados.
    for i, angulo in enumerate((18, 42, 68, 95, 122, 150, 30, 82, 135)):
        rad = math.radians(angulo)
        dx, dy = math.cos(rad), math.sin(rad)
        desloc = (i % 3 - 1) * raio * 0.34
        px, py = -dy * desloc, dx * desloc
        meio = raio * 0.92
        pontos = []
        for t in range(-10, 11):
            u = t / 10
            curva = math.sin(u * math.pi) * raio * 0.16
            pontos.append((cx + px + dx * u * meio - dy * curva,
                           cy + py + dy * u * meio + dx * curva))
        d.line(pontos, fill=escura if i % 2 else clara, width=2)


def ficha(base):
    img = Image.new("RGBA", (272, 330), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([3, 3, 269, 327], radius=7, fill=(251, 246, 234),
                        outline=(201, 180, 140), width=2)
    for y in range(58, 322, 27):
        d.line([14, y, 258, y], fill=(231, 219, 194), width=1)
    d.ellipse([129, 10, 143, 24], fill=(179, 64, 42), outline=(126, 43, 26))
    d.ellipse([133, 13, 138, 18], fill=(224, 112, 90))
    d.text((136, 42), "FICHA DO TECIDO", font=fonte("DejaVuSerif-Bold.ttf", 16),
           fill=TINTA, anchor="mm")
    d.text((136, 76), "58,0", font=fonte("DejaVuSerif-Bold.ttf", 40),
           fill=(179, 64, 42), anchor="mm")
    d.text((212, 88), "/100", font=fonte("DejaVuSerif.ttf", 15),
           fill=(109, 86, 56), anchor="mm")
    linhas = [
        ("arquivos / regras", "3 / 12"),
        ("tokens (usados)", "10 (9)"),
        ("paleta", "7 cores"),
        ("cores via token", "72,2%"),
        ("fora da paleta", "2"),
        ("cor solta", "3"),
        ("órfão / indefinido", "1 / 1"),
        ("duplicações", "5"),
        ("achados", "15"),
    ]
    for i, (rotulo, valor) in enumerate(linhas):
        y = 116 + i * 23
        d.text((20, y), rotulo, font=fonte("DejaVuSerif.ttf", 14),
               fill=(93, 74, 48), anchor="lm")
        d.text((252, y), valor, font=fonte("DejaVuSerif-Bold.ttf", 15),
               fill=(36, 52, 71), anchor="rm")
    torta = img.rotate(1.2, expand=True, resample=Image.BICUBIC)
    base.paste(torta, (528, 66), torta)


def cena(lancadeira_x=150, balanco=0.0, tecido_extra=0):
    img = Image.new("RGB", (LARGURA, ALTURA), (239, 230, 212))
    d = ImageDraw.Draw(img)
    # Parede de tábuas e assoalho.
    for x in range(0, LARGURA, 68):
        d.line([x, 0, x, 414], fill=(227, 213, 186), width=2)
    d.rectangle([0, 414, LARGURA, ALTURA], fill=(196, 164, 118))
    for x in range(-40, LARGURA, 92):
        d.line([x, ALTURA, x + 130, 414], fill=(176, 143, 98), width=2)
    d.line([0, 414, LARGURA, 414], fill=(160, 128, 84), width=3)

    d.text((40, 30), "ARA 458 · Trama", font=fonte("DejaVuSerif-Bold.ttf", 27),
           fill=TINTA, anchor="lm")
    d.text((40, 56), "Cada cor, no seu fio", font=fonte("DejaVuSerif.ttf", 15),
           fill=(109, 86, 56), anchor="lm")

    # Moldura do tear.
    x0, x1, y0, y1 = 64, 492, 84, 356
    # Urdidura: fios verticais coloridos.
    fios = 34
    xs = [x0 + 34 + i * (x1 - x0 - 68) / (fios - 1) for i in range(fios)]
    d.rectangle([x0 + 22, y0 + 18, x1 - 22, y1 - 6], fill=(247, 239, 219))
    for i, x in enumerate(xs):
        cor = PALETA[i % len(PALETA)]
        d.line([x, y0 + 20, x, y1 - 4], fill=cor, width=5)
        d.line([x + 2, y0 + 20, x + 2, y1 - 4],
               fill=tuple(max(0, c - 40) for c in cor), width=1)
    # Fios fora da paleta escapando.
    d.line([(x1 - 58, 150), (x1 - 18, 168), (x1 - 8, 206)],
           fill=(147, 51, 31), width=4)
    d.line([(x1 - 84, 188), (x1 - 40, 210), (x1 - 34, 246)],
           fill=(232, 200, 90), width=4)
    # Pente (dentes verticais entre duas travessas).
    d.rectangle([x0 + 26, y0 + 40, x1 - 26, y0 + 47], fill=MADEIRA)
    d.rectangle([x0 + 26, y0 + 78, x1 - 26, y0 + 85], fill=MADEIRA)
    for x in range(x0 + 32, x1 - 28, 13):
        d.line([x, y0 + 47, x, y0 + 78], fill=(122, 82, 48), width=2)
    # Liço com olhais pendurados.
    d.rounded_rectangle([x0 + 26, 196, x1 - 26, 206], radius=4, fill=MADEIRA)
    for x in range(x0 + 36, x1 - 30, 15):
        d.line([x, 206, x, 228], fill=(90, 64, 36), width=2)
        d.ellipse([x - 2, 224, x + 2, 230], outline=(90, 64, 36), width=1)
    # Tecido já tramado, listrado com urdidura aparecendo.
    topo_tecido = 262 - tecido_extra
    faixas = [(179, 64, 42), (246, 239, 227), (77, 124, 95), (217, 164, 65),
              (62, 109, 156), (246, 239, 227), (179, 64, 42)]
    altura_faixa = (y1 - 6 - topo_tecido) / len(faixas)
    for i, cor in enumerate(faixas):
        ya = topo_tecido + i * altura_faixa
        d.rectangle([x0 + 26, ya, x1 - 26, ya + altura_faixa], fill=cor)
    for i, x in enumerate(xs):
        if i % 2 == 0:
            d.line([x, topo_tecido, x, y1 - 6],
                   fill=PALETA[i % len(PALETA)], width=4)
    d.line([x0 + 26, topo_tecido, x1 - 26, topo_tecido],
           fill=(246, 239, 227), width=3)
    # Fio da trama saindo da lançadeira.
    d.line([(lancadeira_x + 226, 238), (x1 - 30, 252)],
           fill=(179, 64, 42), width=3)
    lancadeira(img, lancadeira_x, 214)
    d = ImageDraw.Draw(img)
    # Vigas e montantes por cima das pontas dos fios.
    montante(d, x0, y0, x0 + 24, y1 + 20)
    montante(d, x1 - 24, y0, x1, y1 + 20)
    viga(d, x0 - 8, y0 - 8, x1 + 8, y0 + 18)
    viga(d, x0 - 8, y1 - 4, x1 + 8, y1 + 22)
    for cx, cy in [(x0 + 12, y0 + 5), (x1 - 12, y0 + 5),
                   (x0 + 12, y1 + 9), (x1 - 12, y1 + 9)]:
        d.ellipse([cx - 5, cy - 5, cx + 5, cy + 5], fill=(76, 53, 32))
        d.ellipse([cx - 2, cy - 3, cx + 1, cy], fill=(201, 154, 99))
    # Franja balançando e pedais.
    for i, x in enumerate(xs):
        desvio = math.sin(balanco + i * 0.7) * 3
        d.line([x, y1 + 22, x + desvio, y1 + 48],
               fill=PALETA[i % len(PALETA)], width=4)
    for i, px in enumerate((168, 300)):
        inclina = 4 if i == 0 else -3
        d.polygon([(px, 430 + inclina), (px + 116, 430 - inclina),
                   (px + 116, 442 - inclina), (px, 442 + inclina)],
                  fill=MADEIRA, outline=MADEIRA_ESCURA)
        d.line([px + 58, 430, px + 58, 406], fill=(90, 64, 36), width=3)

    ficha(img)
    d = ImageDraw.Draw(img)
    # Novelos no assoalho, um fio solto ligando ao tear.
    d.line([(512, 428), (470, 404), (430, 420), (398, 398)],
           fill=(179, 64, 42), width=3)
    novelo(d, 548, 420, 30, (179, 64, 42))
    novelo(d, 614, 430, 24, (77, 124, 95))
    novelo(d, 672, 418, 28, (217, 164, 65))
    novelo(d, 736, 430, 22, (122, 77, 143))
    return img


def main():
    assets = os.path.join(RAIZ, "assets")
    os.makedirs(assets, exist_ok=True)
    print_img = cena(lancadeira_x=150)
    print_img.save(os.path.join(assets, "print.png"))
    quadros = []
    total = 24
    for i in range(total):
        fase = i / total
        # Lançadeira vai e volta; tecido cresce um tico na ida.
        vai = fase * 2 if fase < 0.5 else 2 - fase * 2
        suave = vai * vai * (3 - 2 * vai)
        x = 84 + suave * 238
        quadros.append(cena(lancadeira_x=x, balanco=fase * math.tau,
                            tecido_extra=int(suave * 7)))
    quadros = [q.quantize(colors=160, method=Image.MEDIANCUT) for q in quadros]
    quadros[0].save(
        os.path.join(assets, "demo.gif"),
        save_all=True,
        append_images=quadros[1:],
        duration=95,
        loop=0,
    )
    print("print.png e demo.gif gerados em", assets)


if __name__ == "__main__":
    main()
