"""Original 32 kHz scores. Each note gives its instrument, onset and length in ms, pitch in Hz and strength."""

from math import cos, pi, sin

SCORES = {
    'return_rip': [('blade',0,91,390,.86),('tear',153,272,455,1.32),('body',162,190,85,.93)],
    'saw_lock': [('rasp',0,224,238,1),('metal',272,122,318,1.26),('body',274,162,93,1.08)],
    'blade_bind': [('strain',0,246,640,.81),('blade',325,145,310,1.22),('body',331,144,96,1.05)],
    'whirl_edge': [('spin',0,260,350,.91),('tear',286,145,295,1.2),('body',290,136,92,1.12)],
    'shield_crack': [('wood',0,64,217,.72),('splinter',103,144,380,.88),('snap',278,112,755,1.14),('body',282,169,91,1.19)],
    'crushing_fist': [('body',0,110,112,.95),('rasp',143,76,123,.85),('crush',269,180,81,1.3)],
    'rockfall': [('metal',0,87,189,1.05),('rubble',167,185,158,.9),('crush',414,181,63,1.34)],
    'plate_dent': [('strain',0,234,125,.78),('metal',290,159,172,1.14),('body',297,233,68,1.24)],
    'barb_pull': [('snap',0,65,356,.91),('rasp',98,129,147,.96),('suction',299,121,165,1.15),('body',326,105,95,.98)],
    'buried_blast': [('body',0,120,115,1.04),('crush',264,199,62,1.25),('flame',272,132,155,.83)],
    'screw_pierce': [('spin',0,203,204,.95),('rasp',220,84,370,1.06),('body',350,185,76,1.4)],
    'bank_blade': [('metal',0,83,820,.86),('metal',119,81,1080,.88),('body',273,165,105,1.32)],
    'parry_return': [('metal',0,137,512,1.06),('blade',219,133,355,1.15),('body',230,146,101,1.11)],
    'disarm_ring': [('metal',0,140,1000,1),('metal',159,90,735,.91),('clatter',282,186,590,.86)],
    'chain_haul': [('metal',0,72,340,.94),('clatter',95,172,735,1.04),('body',319,175,85,1.31)],
    'ward_absorb': [('body',0,114,85,1.17),('halo',183,304,171,1.02)],
    'ice_fracture': [('crystal',0,49,1760,.57),('splinter',106,124,1060,.83),('glass',282,174,1020,1.18),('body',285,130,117,.92)],
    'arc_snap': [('charge',0,223,251,.86),('arc',275,105,390,1.22),('body',279,158,96,1.15)],
    'oil_ignite': [('flame',0,110,310,.77),('bubble',139,151,185,.94),('crush',349,153,79,1.22)],
    'sticky_snap': [('wet',0,104,188,1),('strain',140,196,224,.82),('snap',368,105,387,1.12),('body',371,123,103,1.05)],
    'bone_collapse': [('wood',0,62,410,.71),('clatter',102,142,355,.84),('metal',306,110,260,1.13),('rubble',312,174,237,.88),('body',316,152,82,1.13)],
    'bee_dive': [('buzz',0,214,162,.8),('buzz',232,79,267,1.04),('body',344,148,111,1.25)],
    'fuse_line': [('spark',0,125,460,.76),('spark',147,96,697,.85),('flame',283,181,175,1.17),('body',291,177,85,1.14)],
    'fire_crown': [('flame',0,116,221,.83),('flame',134,124,307,.9),('flame',302,226,410,1.24),('crush',319,209,80,1.2)],
    'frost_stitch': [('crystal',0,68,1360,.81),('crystal',87,54,1860,.72),('spike',212,150,483,1.13),('glass',233,81,1380,.79)],
    'forked_arc': [('arc',0,76,273,.91),('arc',103,68,568,.95),('arc',175,73,826,.96),('body',259,184,89,1.2)],
    'water_lance': [('liquid',0,128,347,.84),('spike',150,119,480,1.02),('wet',281,153,185,1.18)],
    'tidal_wall': [('surge',0,206,118,.83),('wet',263,151,204,1.04),('crush',287,218,69,1.26)],
    'wind_shear': [('wind',0,138,458,.86),('wind',154,91,812,.94),('tear',279,169,314,1.2),('body',292,132,110,.91)],
    'thorn_rise': [('wood',0,61,185,.87),('splinter',79,153,225,.99),('spike',275,167,285,1.23)],
    'earth_seal': [('rubble',0,161,140,.88),('wood',195,80,212,.93),('crush',326,224,56,1.32)],
    'prism_ray': [('crystal',0,111,760,.78),('halo',94,134,460,.77),('beam',240,173,620,1.1),('body',251,131,119,1.02)],
    'void_siphon': [('hollow',0,171,222,.82),('suction',196,149,318,1.0),('hollow',369,159,117,1.13)],
    'dawn_heal': [('chime',0,139,330,.77),('chime',121,148,493,.85),('halo',261,253,329,.96),('chime',263,218,659,.83)],
    'acid_spit': [('bubble',0,95,247,.79),('wet',125,94,219,1.03),('fizz',255,219,550,1.04)],
    'sleep_pollen': [('wind',0,112,680,.62),('chime',131,138,587,.85),('chime',263,142,440,.79),('halo',380,189,294,.79)],
    'purify_bell': [('chime',0,128,738,.83),('glass',164,90,1120,.71),('chime',280,239,932,.92),('halo',288,185,466,.7)],
    'blood_pulse': [('heart',0,110,126,.95),('heart',139,79,161,.82),('heart',323,195,90,1.13),('hollow',333,153,211,.73)],
}


def gesture(c, kind, at, length, hz, weight):
    def tone(wave, start, end, level, decay=1.5, offset=0, span=1):
        c.layer(wave, at+offset, length*span, start, end, weight*level, decay)

    if kind == 'body':
        c.strike(at,length,hz,hz*3.7,4200,weight)
    elif kind == 'crush':
        c.strike(at,length,hz,hz*4.1,5100,weight)
        tone('noise',3600,270,1.32,1.22)
        tone('pulse',hz*3.2,hz*1.33,.77,1.1)
    elif kind in ('blade','tear'):
        long = kind == 'tear'
        tone('noise',12800 if long else 9200,760 if long else 1620,1.27,1 if long else 2.2)
        tone('pulse',hz*2.7,hz*.54,1.03,.86 if long else 1.56)
        if long:
            tone('triangle',hz*1.63,hz*.31,.93,1)
    elif kind in ('spin','rasp','buzz','charge','strain'):
        pulses={'spin':7,'rasp':9,'buzz':11,'charge':12,'strain':5}[kind]
        for j in range(pulses):
            t=j/pulses;pitch=hz*(1+1.1*t if kind in ('spin','buzz','charge') else 1-.37*t)
            c.layer('noise' if kind=='rasp' else 'pulse',at+length*t,length/pulses*.82,
                    pitch*(18 if kind=='rasp' else 1),pitch*(6 if kind=='rasp' else 1.16),
                    weight*(.57+.52*t),.51,.17 if kind=='buzz' else .31)
        tone('triangle',hz*.68,hz*(1.29 if kind in ('charge','strain','buzz') else .54),.69,.25)
        if kind=='strain':
            tone('bell',hz*1.11,hz*1.8,.57,.5)
    elif kind in ('metal','wood','snap','crystal','chime','glass'):
        if kind=='wood':
            tone('triangle',hz*2.3,hz*.78,1.1,2);tone('noise',3350,730,.64,3)
        elif kind=='snap':
            tone('noise',13000,2400,1.64,2.8);tone('pulse',hz*2.2,hz*.55,1.05,2.38)
        else:
            tone('bell',hz,hz*(.7 if kind=='metal' else .98),1.02,1.8)
            tone('bell',hz*(1.493 if kind=='chime' else 1.77),hz*(1.49 if kind=='chime' else 1.57),.64,2.14)
            if kind in ('metal','glass'):
                tone('noise',11000 if kind=='glass' else 5600,1230,.95,2.65)
                tone('triangle',hz*.49,hz*.33,.76,2.6)
    elif kind in ('splinter','clatter','rubble','bubble','spark'):
        times={'splinter':[0,.23,.39,.60,.78],'clatter':[0,.28,.49,.63,.74,.86],
               'rubble':[0,.16,.39,.53,.67,.85],'bubble':[0,.32,.53,.76],
               'spark':[0,.14,.37,.46,.69,.83]}[kind]
        for j,t in enumerate(times):
            pitch=hz*(1,.68,1.44,.9,1.21,.74)[j]
            span=length*min(.27,1-t)
            wave={'splinter':'pulse','clatter':'bell','rubble':'triangle','bubble':'sine','spark':'noise'}[kind]
            c.layer(wave,at+length*t,span,pitch*(13 if kind=='spark' else 1.5),
                    pitch*(2.8 if kind=='bubble' else .62),weight*(1-.26*t),1.33)
            if kind in ('rubble','splinter'):
                c.layer('noise',at+length*t,span,4100,570,weight*.75,1.68)
    elif kind in ('wet','suction','liquid'):
        rise=kind!='wet'
        tone('sine',hz*.62 if rise else hz*2.8,hz*2.4 if rise else hz*.54,1.25,1.17)
        tone('pulse',hz*1.19,hz*(2.9 if rise else .75),.71,1.15)
        tone('noise',2200,640,.81,2.1)
    elif kind in ('flame','surge','wind','fizz'):
        band={'flame':5500,'surge':2300,'wind':4800,'fizz':11000}[kind]
        tone('noise',band*.37 if kind=='wind' else band,band*1.77 if kind=='wind' else band*.21,1.4,.65)
        tone('triangle',hz,hz*(1.85 if kind=='wind' else .49),.85,1.04)
        if kind=='flame':
            tone('pulse',hz*1.38,hz*.57,.78,1.32)
    elif kind in ('halo','hollow','beam','heart','arc','spike'):
        if kind=='halo':
            for ratio,gain in [(1,.85),(1.5,.54),(2,.38)]:
                tone('sine',hz*ratio*.966,hz*ratio,gain,1.13)
        elif kind=='hollow':
            tone('triangle',hz*1.6,hz*.51,.95,1);tone('sine',hz*.99,hz*.47,.91,1.25)
        elif kind=='beam':
            tone('pulse',hz*1.48,hz*.76,1.03,.37);tone('sine',hz*2.02,hz*1.49,.78,.47)
        elif kind=='heart':
            tone('sine',hz*1.9,hz*.61,1.43,1.75);tone('pulse',hz*3,hz*1.26,.79,1.88)
        elif kind=='arc':
            tone('noise',14200,1300,1.46,1.54);tone('pulse',hz*3.1,hz*.6,1.12,.99)
        else:
            tone('pulse',hz*2.4,hz*.54,1.08,1.52);tone('triangle',hz*.85,hz*.34,.98,1.62)
    else:
        raise ValueError(kind)


def true_peak(samples):
    """Estimate inter-sample peaks before browsers resample the 32 kHz recordings."""
    radius = 10
    padded = [0.] * radius + samples + [0.] * radius
    peak = max(map(abs, samples))
    for phase in (.25, .5, .75):
        taps = []
        for offset in range(-radius+1, radius+1):
            x = offset - phase
            taps.append(sin(pi*x)/(pi*x) * (.5 + .5*cos(pi*x/radius)))
        total = sum(taps)
        taps = [tap/total for tap in taps]
        for i in range(1, len(samples)+1):
            peak = max(peak, abs(sum(a*b for a,b in zip(padded[i:i+len(taps)],taps))))
    return peak


def render(clip_type, destination):
    destination.mkdir(parents=True, exist_ok=True)
    for name, score in SCORES.items():
        clip = clip_type(name)
        for gesture_name, onset, length, pitch, strength in score:
            gesture(clip, gesture_name, onset, length, pitch, strength)
        clip.save(destination, peak_meter=true_peak)
