from x_b import *
# a hearing from the kitchen: an empty courtroom on the laptop, the greca, the green plantains
from PIL import Image, ImageDraw, ImageFilter
from rd3d import font
W, H_ = 1500, 925; im = Image.new('RGB', (W, H_), '#1d2733'); d = ImageDraw.Draw(im); d.rectangle((0, 0, W, 120), fill='#17395f'); d.text((44, 24), 'AUDIENCIA VIRTUAL', font=font('sans', 68), fill='white')
d.rectangle((44, 150, 1110, 770), fill='#a9764c')
for k in range(11): d.rectangle((44 + k * 97, 150, 44 + k * 97 + 90, 540), fill='#c08a58' if k % 2 else '#b37d4e')
d.rectangle((44, 575, 1110, 770), fill='#6a4126'); d.rectangle((180, 440, 980, 610), fill='#7e4c2b'); d.rectangle((160, 420, 1000, 452), fill='#99603a')
for x in (330, 545, 760): d.rounded_rectangle((x, 245, x + 86, 422), 16, fill='#3a2318')
im.paste(im.crop((44, 150, 1110, 770)).filter(ImageFilter.GaussianBlur(5)), (44, 150))
for k, (n, c) in enumerate((('A', '#2c9a8c'), ('T', '#d9772a'), ('U', '#4a78c8'))): y = 150 + k * 210; d.rounded_rectangle((1140, y, 1456, y + 196), 12, fill='#33435a'); d.ellipse((1226, y + 26, 1370, y + 170), fill=c); F = font('sans', 84); d.text((1298 - d.textlength(n, font=F) / 2, y + 44), n, font=F, fill='white')
for k, c in enumerate(('#50627a', '#50627a', '#d2392e', '#50627a')): d.ellipse((590 + k * 92, 808, 664 + k * 92, 882), fill=c)
sc = os.path.join(PH, f'b-aud{os.getpid()}.png'); im.save(sc)
box((2.2, .95, .04), (0, .1, -.02), tex('blue_painted_planks', .9, '2k', tint='#f0fffc'), bev=.01)
laptop(sc, (-.06, .02, 0), 12, 110, .8); greca((.24, .13, 0), 60, 1.15); taza((.3, -.08, 0), -30, 1.05)
for i, (x, y, r, k) in enumerate(((-.42, .1, 30, 'bunch'), (-.33, -.1, 80, 'bananas_a'), (-.4, -.15, 120, 'bananas_d'))): tinte(pick('bananas', k, (x, y, 0), r, 1.35), '#7dc03a', 1, .4, .8, 1.0)
model('food_lime_01', (.44, -.02, 0), 0, 1); model('food_lime_01', (.49, .03, 0), 70, 1); model('food_avocado_01', (.45, .12, .04), 40, 1.1, tilt=(80, 0))
leo((-.62, .47, .215), .1, 40, (.5, -.45))
pared('#ffeec0', .56, (-3, 3), hole=(-.42, .74, 1.05, .98), shut='#d0573c', open_=(100, 100)); sh = tex('brown_planks_09', 1, '2k', tint='#e8c090'); box((.0001, .0001, .0001), (9, 9, 9), sh, bev=0)
sombrero((.62, .53, .62), 0, (78, 0), .95)
palma((-1.5, 13, -1.5), 6.6, 1, 3, 4); platano((-1.5, 4.0, -1.2), 1.05, 3); platano((.1, 5.4, -1.2), 1.0, 6); casita((-5.0, 15, -1.5), 14, wall='#d9876a', roof='#cfd3d3'); tierra('leafy_grass', 1.6, '#a9c95c', (80, 60), 31, z=-1.4); hd('kloofendal_43d_clear_puresky', .3, .6)
sun(33, -138, 4.6, .8, (1, .87, .68)); area((1.1, -1.4, 1.6), (.1, .3, .2), 1.3, 44, (1, .93, .84))
camera((.02, -1.24, .47), (-.05, .1, .215), 36, 3.8, (-.06, .05, .1)); EXP = .35
