"""then and now: the same table, the same Leo and the same eye for both pictures of a pair (the museum's slider lays one over the other)"""
from x_a import *
def mesa(hoy):
    """an old lime wall and lamplight, or the same wall freshly painted on a clear morning"""
    muro(tex('blue_plaster_weathered', 1.5, '2k') if not hoy else paint('fresca', '#6fb7ae', .6, .05, 2, .05, '#f1ead8'), 5, 3, .62, 0, -.6, .15)
    box((5, .02, .10), (0, .54, .05), wood('zoc') if not hoy else paint('zocalo', '#f4ecd8', .5, .05), bev=.004)
    tablones(wood('mesa', '#2c1408', '#5a2c14', '#8a4e28', .5) if not hoy else wood('mesa', '#7a4a22', '#b07a44', '#d9a868', .35), 2.4, 1.1, 6, y=0)
    leo((.315, .16, 0), .098, -20, (-.42, -.12))
    if hoy: fondo('kloofendal_48d_partly_cloudy_puresky', .5, .75); sun(42, -38, 3.6, .7, (1, .95, .86)); area((1.2, -1.4, 1.5), (0, 0, .1), 1.4, 16, (1, .97, .92))
    else: fondo('kloofendal_48d_partly_cloudy_puresky', .5, .22); area((-1.1, -.5, 1.0), (0, .05, .05), .35, 21, (1, .70, .40)); area((1.4, -1.5, 1.7), (0, 0, .1), 1.6, 11, (1, .82, .62))
    camera((-.03, -1.02, .60), (.015, .06, .115), 40, 7, (0, -.02, .05))
