from x_e import *
# old shelves of the civil registry: volumes nobody opens to the public any more, bars of sun from the louvres, Leo between them
sh = tex('worn_planks', 1.0, '2k', tint='#e0b48a')
for z in (-.42, 0, .47): box((3, .36, .032), (0, .15, z - .016), sh, bev=.004)
box((3, .03, 1.6), (0, .34, .1), tex('worn_planks', 1.1, '2k', tint='#a97f58'), bev=0); [box((.035, .37, 1.6), (x, .15, .1), sh) for x in (-1.02, 1.02)]
def et(a, b): return words(420, 560, [(a, .3, 'serifb', .15), (b, .62, 'serifi', .17)], '#e4d5ab', '#3a2412', '#7a5630', 6, len(a + b))
C = ['#7a3324', '#3f5a48', '#8a6a3c', '#2f4a5c', '#6b2a2a']; E_ = [('NACIMIENTOS', '1944'), ('MATRIMONIOS', '1951'), ('DEFUNCIONES', '1957'), ('NACIMIENTOS', '1963'), ('DIVORCIOS', '1968')]
x = -.62; r = random.Random(2)
for i, (a, b) in enumerate(E_): t = (.098, .088, .1, .09, .084)[i]; lomo(x + t / 2, .0 + r.uniform(0, .012), 0, t, (.35, .33, .36, .335, .34)[i], .25, C[i], et(a, b), 0, True, True); x += t + .002
lomo(x + .1, .01, 0, .085, .33, .25, '#8a7a5a', et('ACTAS', '1972'), -15, True, True)
for i, (c, a, w) in enumerate((('#6b5636', 6, .3), ('#5a2a1c', -5, .28))): z = i * .066; box((w, .235, .06), (.74, .12, z + .032), paint('lom' + c, c, .7, .4, 5, .2, '#b7a37c'), (0, 0, R_(a)), .004); box((w - .01, .232, .046), (.74, .114, z + .032), plain('hojas', '#d9c79c', .9), (0, 0, R_(a)), .001)
so = plain('soga', '#c9b083', .95)
def ata(): [box((.24, .3, .0016), (r.uniform(-.004, .004), 0, .004 + i * .0045), paper('viejo%d' % (i % 3), ('#dcc896', '#cfb883', '#e4d5ab')[i % 3]), (0, 0, R_(r.uniform(-3, 3))), 0) for i in range(10)]; box((.246, .006, .05), (0, 0, .024), so, bev=.002); box((.006, .306, .05), (0, 0, .024), so, bev=.002)
grupo(ata, (.73, .13, .131), 84); fila(-1, .98, .0, -.42, C + ['#8a7a5a'], (.28, .345), (.05, .085), .24, 5, None, True, .06); fila(-1, .98, .0, .47, C + ['#8a7a5a'], (.28, .345), (.05, .085), .24, 8, None, True, .06)
leo((.335, -.0, 0), .1, -28, (-.5, .1)); model('round_spectacles', (.16, -.0, 0), 0, 1) if False else None
sky('kloofendal_48d_partly_cloudy_puresky', .12, 0); area((-1.9, -2.3, 1.4), (0, 0, .15), .2, 150, (1, .84, .58)); celosia_sombra((-.95, -1.15, .78), (0, 0, .15), 1.9, 1.4, 9, .5); area((1.3, -1.8, .8), (.2, 0, .1), 1.2, 48, (1, .9, .78)); sombra_palma((-1.3, -1.5, 1.0), (0, 20, 40), .35)
camera((.1, -1.42, .24), (.03, 0, .16), 46, 4, (0, -.03, .15)); EXP = .5
