from x_a import *
tabla(tex('walnut_veneer', 1.1, '2k', rough=.28), 2.2, .9, y=.08, bev=.012)
# shelves of bound volumes
wd = paint('estante', '#5fb0a4', .5, .45, 1, .15, '#c9b48c'); r = random.Random(6); cols = ('#5a1a16', '#1f3a2c', '#6a4a22', '#22304f', '#7a3a1a')
box((3.4, .03, 2.6), (0, 1.42, .3), wd)
for z in (-.12, .3, .72): box((3.4, .3, .03), (0, 1.27, z), wd)
for x in (-1.2, .02, 1.25): box((.035, .3, 1.7), (x, 1.27, .3), wd)
for z in (-.105, .315):
    x = -1.17
    while x < 1.2:
        t = r.uniform(.045, .075); h = r.uniform(.28, .34); c = r.choice(cols)
        if abs(x + t / 2 - .02) > .06 and r.random() > .05:
            a = r.uniform(-.01, .01); o = box((t, .2, h), (x + t / 2, 1.24, z + h / 2 + .012), leather('lomo' + c, c), (0, a, 0), .008); g = plain('oro', '#d9b25c', .3, 1)
            for q in (.2, .3, .78): box((t * 1.01, .002, .006), (x + t / 2, 1.139, z + h * q), g, bev=0)
            sheet(words(200, 260, [('ACTOS', .35, 'serifb', .2), (str(r.randint(1, 60)), .7, 'serif', .22)], '#efe2c0', '#3a2412'), t * .72, .055, (x + t / 2, 1.1385, z + h * .56), (90, 0, 0), n=1, thick=.0003)
        x += t + r.uniform(.001, .006)
def pag(seed, tit=None):
    q = random.Random(seed); im = Image.new('RGB', (1100, 1500), '#efe4c6'); d = ImageDraw.Draw(im)
    for k in range(24): y = 190 + k * 52; d.line((60, y, 1040, y), fill='#b8a98a', width=2)
    for x in (170, 330, 860): d.line((x, 120, x, 1440), fill='#c08a7a', width=3)
    if tit: d.text((550, 80), tit, font=font('serifb', 90), fill='#3a2412', anchor='mm')
    for k in range(0, 19): y = 190 + k * 52 - 8; ink = '#1f2f5a'; d.text((115, y), str(k + 1), font=letra(40), fill=ink, anchor='ms'); d.text((345, y), q.choice(('Contrato de alquiler', 'Venta de solar', 'Préstamo con garantía', 'Venta de vehículo', 'Poder especial', 'Arrendamiento')), font=letra(44), fill=ink, anchor='ls'); d.line([(885 + i * 6, y - 10 + 9 * math.sin(i * q.uniform(.7, 1.3))) for i in range(20)], fill=ink, width=3)
    p = os.path.join(assets3d.PH, f'w{os.getpid()}-pg{seed}.png'); im.save(p); return p
abierto((-.13, -.04, 0), 5, pag(1, 'REGISTRO DE ACTOS'), pag(2), .24, .33, .03, '#5a1a16'); 
sello((.2, -.12, 0), -25, s=1.25); lathe([(0, 0), (.034, 0), (.036, .004), (.036, .014), (.034, .016), (0, .016)], (.3, -.07, 0), plain('tintero', '#1a1c22', .3), 48); lathe([(0, .0165), (.03, .0165)], (.3, -.07, 0), plain('almohadilla', '#27357a', .8), 48); boli((-.02, -.16, .034), 40, '#111418')
e = sign(['REGISTRO', 'DE ACTOS'], .3, .13, (-.36, .32, .078), 8, '#f3ead2', '#5a1a16', 'serifb', '#b98a3a', .8, '#3a1c0c')
leo((.3, .14, 0), .072, -40, (-.3, -.6))
model('desk_lamp_arm_01', (-.62, .32, 0), 100, .6) if False else None
sky('kloofendal_48d_partly_cloudy_puresky', .15); area((1.5, -1.3, 1.5), (0, .2, .1), 1.4, 16, (1, .92, .82)); area((0, .0, 1.6), (0, 1.3, .3), 1.3, 30, (1, .8, .56)); sol_ventana(33, -55, 7, (-.1, -.02, 0), .9, .55, (2, 1), 2, .5, (1, .84, .6))
camera((.03, -1.08, .5), (.0, .1, .13), 40, 3.2, (-.03, .0, .05)); EXP = .3
