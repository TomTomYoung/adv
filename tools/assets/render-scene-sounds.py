"""Render the seven story cues as original mono 32 kHz PCM, using the Python standard library."""
import argparse
from array import array
from math import cos, exp, pi, sin, sqrt, tau
from pathlib import Path
from random import Random
import sys
import wave

RATE = 32000
OUTPUT = Path(__file__).resolve().parents[2] / 'assets/audio/se'


def voice(seconds, sample):
    count = round(seconds * RATE)
    # The tiny edge ramps preserve transients and end each component at zero.
    return [sample(i / RATE, i / count) * min(1, i / 18, (count - 1 - i) / 90)
            for i in range(count)]


def mix(*parts):
    """Superpose (onset in seconds, source samples, linear gain) triples."""
    result = []
    for onset, source, gain in parts:
        start = round(onset * RATE)
        result.extend([0.] * max(0, start + len(source) - len(result)))
        for i, value in enumerate(source, start):
            result[i] += gain * value
    return result


def lowpass(samples, cutoff):
    a = 1 - exp(-tau * cutoff / RATE)
    state = 0.
    result = []
    for sample in samples:
        state += a * (sample - state)
        result.append(state)
    return result


def noise(rng, low, high):
    a, b = 1 - exp(-tau * low / RATE), 1 - exp(-tau * high / RATE)
    rumble = filtered = smooth = 0.
    gain = sqrt(RATE / high)

    def next_sample():
        nonlocal rumble, filtered, smooth
        raw = rng.uniform(-1., 1.)
        rumble += a * (raw - rumble)
        filtered += b * (raw - rumble - filtered)
        smooth += b * (filtered - smooth)
        return gain * smooth
    return next_sample


def set_level(samples, rms, peak):
    gain = min(rms / sqrt(sum(v * v for v in samples) / len(samples)), peak / max(map(abs, samples)))
    return [v * gain for v in samples]


def shoe(rng, weight):
    # The heel excites a low sole resonance, followed by a separate, longer toe scuff.
    grit, cloth = noise(rng, 350, 2400), noise(rng, 550, 3300)
    heel = voice(.135, lambda t, p: (
        .72 * exp(-31*t) * sin(tau * weight * (77*t + .92 * (1 - exp(-20*t))))
        + .52 * exp(-49*t) * grit()))
    toe = voice(.145, lambda t, p: sin(pi * p**.75)**2 * (.63 * cloth()
        + .26 * sin(tau * weight * 125 * t) * exp(-20*t)))
    return mix((0, heel, 1.), (.059, toe, .78))


def footsteps():
    rng = Random('the shoes following Dai')
    dry = mix((0, shoe(rng, .97), .82), (.347, shoe(rng, 1.04), 1.))
    near = set_level(mix((0, dry, 1.), (.029, lowpass(dry, 1650), .12)), .14, .78)
    # Derive the distant tread from exactly the same two contacts. Attenuate the
    # later contact further; early reflections carry more energy relative to the direct path.
    distant = lowpass(lowpass(near, 1100), 840)
    receding = [v * (.45 - .15 * min(1., i / (.45 * RATE))) for i, v in enumerate(distant)]
    far = mix((0, receding, .88), (.068, receding, .34), (.129, lowpass(receding, 580), .19))
    return near, far


def well():
    rng = Random('stone well')
    drops = []
    for start, hz, gain in [(0, 660, .65), (.255, 870, .86)]:
        silk = noise(rng, 550, 2550)
        drop = voice(.16, lambda t, p: exp(-49*t) * (.24 * silk()
            + sin(tau * hz * (t + 2.6*t*t)) + .40 * sin(tau * hz * .55 * t)))
        drops.append((start, drop, gain))
    direct = mix(*drops)
    # Successive returns from the shaft lose treble and get progressively softer.
    parts = [(0, direct, .64)]
    reflected = direct
    for at, cutoff, gain in [(.107, 2500, .52), (.214, 2100, .33),
                             (.327, 1600, .19), (.447, 1050, .10), (.563, 810, .045)]:
        reflected = lowpass(reflected, cutoff)
        parts.append((at, reflected, gain))
    return set_level(mix(*parts), .12, .75)


def mirror():
    # Single glass contact; the slightly offset partials beat while the image settles.
    rng = Random('mirror glass')
    flick = noise(rng, 1050, 4200)
    glass = voice(.66, lambda t, p: (1 - p)**2 * (
        .70 * sin(tau * 744 * t) * exp(-4.2*t) + .27 * sin(tau * 751 * t) * exp(-4*t)
        + .24 * sin(tau * 2029 * t) * exp(-12*t) + .16 * sin(tau * 2831 * t) * exp(-18*t)
        + .28 * exp(-150*t) * flick()))
    return set_level(glass, .15, .77)


def door():
    rng = Random('door into tomorrow')
    rub, iron = noise(rng, 220, 1150), noise(rng, 890, 3800)
    hinge = voice(.395, lambda t, p: sin(pi * p)**1.2 * (.28 * rub()
        + .46 * sin(tau * (190*t - 66*t*t) + .95 * sin(94*t))
        + .20 * sin(tau * (402*t - 117*t*t))))
    catch = voice(.125, lambda t, p: exp(-51*t) * (.72 * iron() + .56 * sin(tau * 762*t)))
    frame = voice(.18, lambda t, p: exp(-33*t) * (sin(tau * 151*t) + .43 * sin(tau * 398*t)))
    return set_level(mix((0, hinge, .63), (.338, catch, .89), (.367, frame, .74)), .15, .77)


def procession():
    rng = Random('procession on the cemetery path')
    parts = []
    # Three people keep different strides. Muted soles and sliding grit build a moving group.
    for onset, cadence, weight in [(0, .525, .88), (.127, .566, .72), (.246, .482, .80)]:
        for stride in range(3):
            start = onset + stride * cadence + .016 * rng.random()
            foot = lowpass(shoe(rng, weight + .05*rng.random()), 1580)
            drag = noise(rng, 280, 1500)
            scrape = voice(.19, lambda t, p: sin(pi * p)**1.15 * drag())
            parts.extend([(start, foot, .50 + .12*rng.random()), (start + .081, scrape, .36)])
    return set_level(mix(*parts), .135, .75)


def stage():
    # The same opening gesture can introduce any of the three performances.
    # Plucked string, wooden flute and hand drum share a downbeat, without fixing a melody.
    rng = Random('musicians on the festival stage')
    hz = 392.
    nail, breath, skin = noise(rng, 900, 3600), noise(rng, 1150, 3200), noise(rng, 135, 1500)
    string = voice(.57, lambda t, p: (1 - p)**1.4 * (
        sin(tau * hz*t) * exp(-5*t) + .50 * sin(tau * hz*2*t) * exp(-11*t)
        + .23 * sin(tau * hz*3*t) * exp(-18*t) + .36 * nail() * exp(-90*t)))
    flute = voice(.47, lambda t, p: (1 - cos(pi * min(1., t/.071))) * .5
        * (1 - cos(pi * min(1., (1-p)/.38))) * .5
        * (.69 * sin(tau * hz * t + .045*sin(32*t)) + .14 * sin(tau * 2*hz*t) + .059 * breath()))
    drum = voice(.21, lambda t, p: exp(-20*t) * (
        sin(tau * (97*t + .71*(1-exp(-21*t)))) + .45 * skin() * exp(-28*t)))
    return set_level(mix((0, drum, .85), (.014, string, .74), (.039, flute, .81)), .16, .78)


def write(path, samples):
    pcm = array('h', (round(v * 32767) for v in samples))
    if sys.byteorder != 'little':
        pcm.byteswap()
    with wave.open(str(path), 'wb') as out:
        out.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
        out.writeframes(pcm.tobytes())


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=OUTPUT)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    near, far = footsteps()
    for name, samples in [('step_near', near), ('step_far', far), ('well', well()), ('mirror', mirror()),
                          ('door', door()), ('procession', procession()), ('stage', stage())]:
        write(args.output / f'se_scene_{name}.wav', samples)
        print(f'se_scene_{name} {len(samples) / RATE:.3f}s')
