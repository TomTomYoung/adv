"""Render the original battle skill cues as mono 32 kHz PCM. Python standard library."""
from array import array
from math import cos, exp, pi, sin, tanh
from pathlib import Path
from random import Random
import argparse
import hashlib
import json
import sys
import wave

from battle_phrase_scores import render as render_battle_phrases

RATE = 32000
DEST = Path(__file__).resolve().parents[2] / 'assets/audio/se'


class Clip:
    def __init__(self, name):
        self.name = name
        self.samples = []
        self.random = Random(name)

    def layer(self, wave_type, start_ms, length_ms, pitch, end_pitch, gain, decay=2,
              duty=.25, glide_ms=None, hold_ms=0, smooth_edges_ms=None):
        offset = round(start_ms * RATE / 1000)
        frames = round(length_ms * RATE / 1000)
        hold_frames = round(hold_ms * RATE / 1000)
        glide_frames = frames if glide_ms is None else max(1, round(glide_ms * RATE / 1000))
        attack_frames, release_frames = 32, min(frames / 3, 220)
        if smooth_edges_ms is not None:
            attack_frames, release_frames = (max(1, round(ms * RATE / 1000)) for ms in smooth_edges_ms)
        self.samples.extend([0.] * max(0, offset + frames - len(self.samples)))
        phase = low = previous = 0.
        value = self.random.uniform(-1, 1)
        for i in range(frames):
            t = i / frames
            hz = pitch * (end_pitch / pitch) ** min(max(0, i - hold_frames) / glide_frames, 1)
            phase += hz / RATE
            if phase >= 1:
                phase -= 1
                if wave_type == 'noise':
                    value = self.random.uniform(-1, 1)
            angle = 2 * pi * phase
            if wave_type == 'noise':
                low += .55 * (value - low)
                previous += .035 * (low - previous)
                sample = low - previous
            elif wave_type == 'pulse':
                # Five harmonics are sufficient for the narrow, buzzy pitched attacks.
                sample = sum(sin(pi * n * duty) * cos(n * angle) / n for n in range(1, 6))
            elif wave_type == 'bell':
                sample = sin(angle) + .34 * sin(2 * pi * (i / RATE) * pitch * 2.73) * exp(-3*t)
            elif wave_type == 'triangle':
                sample = 1 - 4 * abs(phase - .5)
            else:
                sample = sin(angle)
            edge = min(1, i / attack_frames, (frames - 1 - i) / release_frames)
            if smooth_edges_ms is not None:
                edge = edge * edge * (3 - 2 * edge)
            self.samples[offset + i] += gain * edge * exp(-decay * t) * sample

    def glide_voice(self, start_ms, pitch_points, vibrato_hz, vibrato_cents, gain):
        """A continuous voiced glide; its upper partials open as the pitch rises."""
        offset = round(start_ms * RATE / 1000)
        frames = round(pitch_points[-1][0] * RATE / 1000)
        self.samples.extend([0.] * max(0, offset + frames - len(self.samples)))
        phase = 0.
        segment = 0
        for i in range(frames):
            ms = 1000 * i / RATE
            while ms > pitch_points[segment + 1][0]:
                segment += 1
            t0, low = pitch_points[segment]
            t1, high = pitch_points[segment + 1]
            hz = low * (high / low) ** ((ms - t0) / (t1 - t0))
            opening = min(1., ms / 150)
            shimmer = opening * vibrato_cents * sin(2 * pi * vibrato_hz * i / RATE)
            phase = (phase + hz * 2 ** (shimmer / 1200) / RATE) % 1.
            angle = 2 * pi * phase
            voice = sin(angle) + (.08 + .36 * opening) * sin(2 * angle) + .12 * opening * sin(3 * angle)
            edge = min(1., ms / 20, (frames - 1 - i) / (.023 * RATE))
            self.samples[offset + i] += gain * edge * edge * (3 - 2 * edge) * voice

    def room(self, start_ms, tail_ms, rt60_ms, wet_gain):
        """Reverberate only the selected phrase, leaving space for its decay in the WAV."""
        offset = round(start_ms * RATE / 1000)
        dry = self.samples[offset:]
        tail = round(tail_ms * RATE / 1000)
        self.samples.extend([0.] * tail)
        wet = [0.] * (len(dry) + tail)
        # Parallel damped reflections build up across different room paths.
        for delay_ms in (31.7, 37.1, 41.1, 47.9):
            delay = round(delay_ms * RATE / 1000)
            line = [0.] * delay
            feedback = 10 ** (-3 * delay_ms / rt60_ms)
            filtered = 0.
            for i in range(len(wet)):
                pos = i % delay
                reflected = line[pos]
                filtered += .78 * (reflected - filtered)
                line[pos] = (dry[i] if i < len(dry) else 0.) + feedback * filtered
                wet[i] += .5 * reflected
        # Two series all-pass filters diffuse individual repeats into a continuous tail.
        for delay_ms in (6.3, 9.7):
            delay = round(delay_ms * RATE / 1000)
            line = [0.] * delay
            for i, value in enumerate(wet):
                pos = i % delay
                reflected = line[pos]
                wet[i] = reflected - .58 * value
                line[pos] = value + .58 * wet[i]
        for i, value in enumerate(wet):
            fade = min(1., (len(wet) - 1 - i) / (.05 * RATE))
            self.samples[offset + i] += wet_gain * value * fade

    def rhythm(self, wave_type, notes, gain, decay=1.5):
        for start, duration, pitch, end in notes:
            self.layer(wave_type, start, duration, pitch, end, gain, decay)

    def impact(self, start, length, pitch, hiss, weight=1):
        self.layer('sine', start, length, pitch * 2.8, pitch, weight, 3)
        self.layer('noise', start, length * .68, hiss, hiss / 4, .95 * weight, 2.8)

    def strike(self, start, length, low, middle, edge, weight=1):
        """Pitched impact body and a short contact edge, at this attack's own accents."""
        self.layer('triangle', start, length, low * 1.9, low, 1.45 * weight, 1.75)
        self.layer('pulse', start + 3, length * .74, middle, middle * .64,
                   .98 * weight, 1.85, .31)
        self.layer('noise', start, length * .28, edge, edge * .22, .62 * weight, 2.4)

    def save(self, destination=DEST, peak_meter=None):
        shaped = [tanh(1.2 * value) for value in self.samples]
        peak = peak_meter(shaped) if peak_meter else max(map(abs, shaped))
        scale = .88 * 32767 / peak
        frames = array('h', (round(x * scale) for x in shaped))
        if sys.byteorder != 'little':
            frames.byteswap()
        path = destination / f'se_skill_{self.name}.wav'
        with wave.open(str(path), 'wb') as out:
            out.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
            out.writeframes(frames.tobytes())
        return path


def physical():
    c = Clip('cleave')
    c.rhythm('noise', [(0, 46, 1500, 12900), (48, 93, 10300, 1800)], 1)
    c.layer('pulse', 4, 86, 720, 155, .55); c.impact(47, 109, 83, 8200)
    c.strike(15, 195, 99, 485, 7200, 1.15)
    c.save()
    c = Clip('volley')
    for start, pitch in [(0, 1180), (43, 1460), (84, 1740)]:
        c.layer('triangle', start, 38, pitch, pitch / 3, .87)
        c.impact(start + 19, 62, 125, 10500, .8)
    c.strike(3, 85, 143, 490, 5100, 0.93)
    c.strike(46, 83, 131, 465, 4700, 0.94)
    c.strike(88, 150, 113, 405, 4500, 1.06)
    c.save()


def elemental():
    c = Clip('fire')
    # Three square-edged tongues of flame grow rougher and fall in pitch.
    for start, pitch, hiss, length in [(0, 365, 8500, 38), (44, 275, 6000, 45),
                                       (93, 185, 4300, 85)]:
        c.layer('pulse', start, length, pitch, pitch * .78, .76, .65, .125)
        c.layer('noise', start, length, hiss, hiss / 3, .92, 1.05)
    c.layer('triangle', 96, 90, 154, 69, .74, 2)
    c.strike(0, 128, 117, 348, 3500, 1.02)
    c.strike(52, 121, 101, 278, 4100, 0.85)
    c.strike(97, 169, 86, 255, 2900, 1.03)
    c.save()
    c = Clip('inferno')
    for start, hz, length in [(0, 205, 88), (54, 280, 96), (114, 185, 162)]:
        c.impact(start, length, hz / 3, 11500, .96)
        c.layer('pulse', start, length, hz * 2, hz / 2, .77)
    c.strike(0, 165, 97, 345, 4700, 1.02)
    c.strike(112, 209, 72, 242, 3200, 1.12)
    c.save()
    c = Clip('ice')
    # A slab fractures twice, with a few short upper fragments between the cracks.
    c.rhythm('pulse', [(0, 20, 1110, 895), (27, 19, 830, 740),
                       (50, 20, 1650, 1200), (77, 18, 1040, 900)], .45, .65)
    c.layer('triangle', 101, 74, 1460, 980, .36, 2.3)
    c.layer('noise', 100, 12, 10900, 4200, .51)
    c.strike(0, 154, 130, 435, 7200, 1.23)
    c.strike(87, 130, 103, 336, 4500, 0.83)
    c.save()
    c = Clip('glacier')
    c.rhythm('triangle', [(0, 32, 1850, 840), (31, 35, 2330, 1090), (64, 34, 2800, 1370)], .93)
    c.impact(94, 146, 86, 13500); c.layer('bell', 96, 140, 1640, 1510, .73)
    c.strike(0, 138, 115, 420, 6400, 1.04)
    c.strike(89, 225, 78, 300, 6500, 1.2)
    c.save()
    c = Clip('bolt')
    # Two dry discharges separated by silence, followed by the low return stroke.
    for start, width, hz in [(0, 20, 1780), (54, 15, 2340), (88, 28, 1080)]:
        c.layer('pulse', start, width, hz, hz / 3, .83, .48, .125)
        c.layer('noise', start, width, 13200, 7400, 1.12, .65)
    c.layer('triangle', 112, 100, 188, 48, 1.18, 1.4)
    c.layer('noise', 113, 72, 3700, 930, .84, 1.4)
    c.strike(0, 56, 155, 562, 7200, 0.95)
    c.strike(87, 190, 87, 315, 6500, 1.23)
    c.save()
    c = Clip('storm')
    c.rhythm('pulse', [(0, 29, 1670, 310), (39, 24, 2130, 460), (83, 39, 1480, 210)], .96, .65)
    c.impact(6, 47, 121, 12500); c.impact(87, 180, 56, 13700)
    c.layer('noise', 139, 133, 3800, 580, .86)
    c.strike(0, 96, 127, 475, 7100, 1)
    c.strike(82, 235, 69, 290, 5800, 1.21)
    c.save()
    c = Clip('light')
    c.rhythm('bell', [(0, 71, 780, 790), (26, 75, 1190, 1190), (58, 118, 1560, 1550)], .87)
    c.impact(56, 105, 124, 10700)
    c.strike(0, 199, 114, 410, 5100, 1.16)
    c.save()
    c = Clip('shadow')
    c.rhythm('pulse', [(0, 61, 370, 349), (50, 68, 311, 277), (109, 115, 185, 69)], .88, .86)
    c.layer('triangle', 9, 189, 183, 78, .78); c.impact(108, 103, 61, 2900)
    c.strike(0, 202, 81, 306, 2700, 1.07)
    c.save()
    c = Clip('root')
    for start, hz in [(0, 4800), (32, 2500), (91, 3600)]:
        c.layer('noise', start, 43, hz, 780, 1.12)
    c.rhythm('triangle', [(10, 76, 240, 80), (90, 117, 184, 57)], 1.04)
    c.strike(0, 111, 117, 399, 4700, 0.95)
    c.strike(83, 180, 89, 287, 2600, 1.03)
    c.save()
    c = Clip('tide')
    c.rhythm('sine', [(0, 56, 360, 1010), (35, 77, 510, 180), (84, 104, 750, 270)], .89)
    c.layer('noise', 34, 145, 6100, 1750, .83); c.impact(79, 97, 99, 4900, .75)
    c.strike(0, 146, 115, 375, 3300, 1.01)
    c.strike(71, 174, 89, 280, 3800, 1.05)
    c.save()
    c = Clip('venom')
    c.rhythm('pulse', [(0, 39, 870, 290), (47, 53, 655, 210), (103, 75, 425, 108)], .81, 1)
    c.layer('noise', 0, 92, 8100, 1670, .9)
    c.strike(0, 182, 103, 399, 3400, 1.04)
    c.save()


def support():
    c = Clip('heal')
    # Connected round notes with a single overtone on the long final step.
    c.rhythm('triangle', [(0, 60, 360, 360), (46, 60, 480, 480),
                          (92, 60, 580, 580), (138, 112, 720, 720)], .96, .82)
    c.layer('pulse', 141, 77, 1440, 1440, .19, 1.9, .125)
    c.save()
    c = Clip('grace')
    c.rhythm('bell', [(0, 91, 370, 370), (39, 103, 554, 554), (78, 130, 740, 740),
                      (119, 139, 932, 932)], .84)
    c.layer('triangle', 114, 145, 466, 466, .65); c.save()
    c = Clip('cleanse')
    # A noisy release leaves a descending staircase and a final high pinpoint.
    c.layer('noise', 0, 36, 2900, 9700, .99, 1)
    c.rhythm('pulse', [(38, 28, 1540, 1540), (73, 27, 1110, 1110),
                       (107, 30, 820, 820)], .67, .8)
    c.layer('triangle', 156, 60, 2030, 2030, .86, 2)
    c.save()
    c = Clip('ward')
    c.impact(0, 100, 112, 7300, .91)
    c.rhythm('triangle', [(0, 55, 278, 278), (53, 125, 417, 417)], .93, .95)
    c.layer('bell', 53, 98, 835, 835, .43); c.save()
    c = Clip('chant')
    c.rhythm('pulse', [(0, 44, 330, 330), (55, 35, 440, 440), (104, 88, 550, 550)], .83, .75)
    c.rhythm('triangle', [(0, 61, 165, 165), (104, 104, 275, 275)], .77); c.save()
    c = Clip('focus')
    c.rhythm('triangle', [(0, 51, 530, 560), (52, 42, 820, 820), (111, 105, 1120, 1120)], .88)
    c.layer('bell', 111, 91, 560, 560, .47); c.save()
    c = Clip('drain')
    c.rhythm('pulse', [(0, 67, 695, 380), (74, 68, 520, 215), (152, 74, 260, 128)], .78)
    c.layer('sine', 16, 173, 278, 91, .81); c.save()


def render_recipe(name, recipe, destination):
    clip = Clip(name)
    for method, *args in recipe:
        if method not in ('impact', 'layer', 'rhythm', 'strike', 'glide_voice', 'room'):
            raise ValueError(f'Unknown recipe operation: {method}')
        getattr(clip, method)(*args)
    return clip.save(destination)


def render_adopted_spark(destination=None):
    destination = destination or DEST.parent / 'skill-spark/v9'
    root = DEST.parents[2]
    recipe = json.loads((root / 'assets/source/audio/skill-spark-brass-l05-02-v9.json').read_text(encoding='utf-8'))
    audio = (root / recipe['master']).read_bytes()
    if hashlib.sha256(audio).hexdigest() != recipe['sha256']:
        raise ValueError('AIMusicの閃き音のマスターが制作原本と一致しません。')
    destination.mkdir(parents=True, exist_ok=True)
    path = destination / 'se_skill_spark.wav'
    path.write_bytes(audio)
    return path


def restore_weapon_contacts(destination, *, verify=True):
    history_file = DEST.parents[1] / 'source/audio/weapon-contact-v1.json'
    history = json.loads(history_file.read_text(encoding='utf-8'))
    for name, definition in history['clips'].items():
        path = render_recipe(name, definition['operations'], destination)
        if verify and hashlib.sha256(path.read_bytes()).hexdigest() != definition['sha256']:
            raise ValueError(f'Original PCM mismatch: {path.name}')


WEAPON_CONTACTS = {
    # Dense short bite, not a thin chime.
    'dagger': [
        ('strike', 0, 126, 117, 520, 6400, 1.24),
        ('impact', 0, 76, 116, 8100, .96),
        ('layer', 'noise', 12, 41, 5800, 1250, 1.03, 1.6),
        ('layer', 'triangle', 21, 77, 260, 103, .7, 2.5),
    ],
    # A single long shove after the point catches.
    'spear': [
        ('strike', 0, 234, 77, 322, 4500, 1.2),
        ('impact', 0, 116, 91, 7000, .84),
        ('layer', 'noise', 28, 147, 2300, 420, 1.22, 1.6),
        ('layer', 'triangle', 37, 152, 206, 82, 1.1, 2.3),
    ],
    # Compact compression without metallic harmonics.
    'fist': [
        ('impact', 0, 149, 71, 4200, 1.4),
        ('layer', 'triangle', 0, 112, 283, 89, 1.26, 2.15),
        ('layer', 'noise', 0, 56, 4300, 620, .93, 1.55),
        ('layer', 'sine', 25, 98, 151, 59, .78, 2.2),
    ],
    # Dry wood knock followed by a midrange woody resonance.
    'staff': [
        ('strike', 0, 192, 92, 383, 3050, 1.17),
        ('impact', 0, 136, 101, 3750, .92),
        ('layer', 'triangle', 7, 113, 690, 438, .72, 3.4),
        ('layer', 'triangle', 22, 152, 330, 243, .76, 2.5),
    ],
    # Blade bite above the deepest, longest landing.
    'axe': [
        ('strike', 0, 294, 61, 292, 5900, 1.33),
        ('impact', 0, 191, 57, 6000, 1.1),
        ('layer', 'noise', 7, 106, 8100, 870, .95, 1.8),
        ('layer', 'triangle', 25, 198, 367, 141, .88, 2.15),
    ],
}


def slash(clip, at, length, pitch, weight):
    clip.layer('noise', at, length * .75, 8400, 1050, .98 * weight, 1.2)
    clip.layer('pulse', at + 6, length, pitch * 2.2, pitch * .56, .74 * weight, 1.65)
    clip.strike(at + 9, length * .85, pitch * .38, pitch * 1.5, 5800, weight)


def swish(clip, at, length):
    clip.layer('noise', at, length, 620, 8500, .80, .24)
    clip.layer('triangle', at + 7, length * .9, 275, 1060, .70, .45)
    clip.layer('pulse', at + 11, length * .8, 182, 510, .48, .7)


def slam(clip, at, length, weight=1):
    clip.strike(at, length, 67, 315, 6800, weight)
    clip.layer('sine', at + 3, length, 205, 54, 1.5 * weight, 2)
    clip.layer('noise', at + 2, length * .38, 4200, 650, weight, 2)


def battle_trap_cues(destination):
    # A ratchet catching twice, a loaded spring snapping, a latch lifted free.
    setting = Clip('trap_set')
    for at, pitch, gain in [(0, 1450, .35), (43, 1890, .58)]:
        setting.layer('noise', at, 16, 6000, 2100, gain, 2.1)
        setting.layer('triangle', at + 2, 32, pitch, pitch * .77, gain * .53, 3)
    setting.layer('sine', 46, 62, 520, 340, .23, 3)
    setting.save(destination)

    spring = Clip('trap_trigger')
    spring.layer('noise', 0, 66, 9300, 820, .80, 2.6)
    spring.layer('pulse', 3, 93, 860, 170, .50, 2.8, .29)
    spring.layer('bell', 9, 116, 1210, 1060, .22, 3)
    spring.layer('sine', 15, 122, 280, 84, .62, 3)
    spring.save(destination)

    release = Clip('trap_disarm')
    release.layer('noise', 0, 95, 1250, 3600, .35, .8, smooth_edges_ms=(21, 16))
    release.layer('sine', 12, 86, 930, 1120, .27, 1.8, smooth_edges_ms=(16, 14))
    release.layer('noise', 115, 18, 4800, 1800, .38, 3)
    release.layer('sine', 116, 70, 720, 540, .30, 3)
    release.save(destination)


def parry_contact(destination):
    clip = Clip('parry_contact')
    # Contact edge, moving scrape and two short inharmonic steel resonances.
    clip.layer('noise', 0, 15, 9800, 4200, .59, 2.4)
    clip.layer('noise', 4, 86, 2300, 7800, .83, 1.6, smooth_edges_ms=(8, 16))
    clip.layer('sine', 3, 99, 1550, 2120, .38, 2.8, glide_ms=62)
    clip.layer('sine', 9, 142, 3350, 3372, .19, 3.2)
    return clip.save(destination)


def attack_phrases(destination):
    destination.mkdir(parents=True, exist_ok=True)
    c = Clip('double_slash')
    slash(c, 0, 112, 320, .96)
    slash(c, 191, 151, 242, 1.16)
    c.save(destination)

    c = Clip('sweeping_slash')
    swish(c, 0, 108)
    slash(c, 196, 223, 262, 1.22)
    c.layer('noise', 224, 158, 4700, 840, .70, 1.25)
    c.save(destination)

    c = Clip('saw_impact')
    for at, pitch in [(0, 535), (54, 449), (110, 370)]:
        c.layer('pulse', at, 53, pitch * 1.6, pitch * .48, .93, .7)
        c.layer('noise', at + 3, 49, 6300, 1150, .92, .85)
        c.layer('triangle', at, 49, pitch * .6, 116, .80, .9)
    slam(c, 244, 183, 1.24)
    c.save(destination)

    c = Clip('drum_smash')
    slam(c, 0, 93, .84)
    slam(c, 149, 101, .99)
    c.strike(313, 138, 94, 445, 8600, 1.30)
    c.layer('noise', 313, 76, 7200, 1350, 1.5, 1.26)
    c.impact(316, 124, 83, 5300, 1.15)
    c.save(destination)

    c = Clip('storm_rumble')
    swish(c, 0, 155)
    for at, low, middle in [(225, 114, 375), (289, 103, 340), (355, 93, 305), (429, 77, 277)]:
        c.strike(at, 95 if at < 429 else 153, low, middle, 2300, .94 if at < 429 else 1.16)
        c.layer('noise', at + 3, 76, 1550, 440, .96, 1.1)
    c.save(destination)

    c = Clip('burst_finale')
    for at, low in [(0, 116), (82, 106), (167, 94)]:
        c.strike(at, 64, low, 385, 4200, .85)
    slash(c, 308, 162, 290, 1.04)
    slam(c, 330, 204, 1.23)
    c.layer('noise', 334, 147, 7700, 900, 1.15, 1.52)
    c.save(destination)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--only', choices=('weapon-contacts', 'previous-weapon-contacts', 'attack-phrases', 'monster-magic-phrases', 'skill-sparks', 'skill-spark', 'spark-timbres', 'parry-contact', 'battle-traps'))
    parser.add_argument('--output', type=Path)
    args = parser.parse_args()
    if args.only == 'previous-weapon-contacts' and args.output is None:
        parser.error('--output is required when restoring the previous clips')
    if args.output is not None and args.only is None:
        parser.error('--output requires --only')
    destination = args.output or DEST
    destination.mkdir(parents=True, exist_ok=True)
    phrase_dir = DEST.parent / 'attack-phrases/v2'
    new_phrases = DEST.parent / 'battle-phrases/v1'
    if args.only == 'battle-traps':
        battle_trap_cues(destination)
    elif args.only == 'parry-contact':
        parry_contact(destination)
    elif args.only == 'spark-timbres':
        from spark_timbres import render
        render(Clip, RATE, args.output or DEST.parent / 'auditions/skill-spark/timbres')
    elif args.only == 'skill-spark':
        render_adopted_spark(args.output)
    elif args.only == 'skill-sparks':
        scores = DEST.parents[1] / 'source/audio/skill-spark-v1.json'
        folder = args.output or DEST.parent / 'auditions/skill-spark'
        folder.mkdir(parents=True, exist_ok=True)
        for name, clip in json.loads(scores.read_text(encoding='utf-8'))['clips'].items():
            render_recipe(name, clip['operations'], folder)
    elif args.only == 'monster-magic-phrases':
        render_battle_phrases(Clip, args.output or new_phrases)
    elif args.only == 'attack-phrases':
        attack_phrases(args.output or phrase_dir)
    elif args.only == 'previous-weapon-contacts':
        restore_weapon_contacts(destination)
    else:
        if args.only is None:
            restore_weapon_contacts(destination)
            render_adopted_spark()
            battle_trap_cues(destination)
            parry_contact(destination)
            physical()
            elemental()
            support()
            attack_phrases(phrase_dir)
            render_battle_phrases(Clip, new_phrases)
        for name, recipe in WEAPON_CONTACTS.items():
            render_recipe(name, recipe, destination)
