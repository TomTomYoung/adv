"""Render the ten audition voices, matched dry/room pairs, and their offline bundle."""
from html import escape
from math import exp, pi, sin, sqrt, tanh
from pathlib import Path
from random import Random
import json
import wave
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

TAU = 2 * pi
ASSETS = Path(__file__).resolve().parents[2] / 'assets'
SCORE = ASSETS / 'source/audio/skill-spark-timbres-v1.json'
PAGE_TEMPLATE = Path(__file__).with_name('spark-timbres.html.in')


def oscillator(voice, phase, hz, t, opening, air):
    kind = voice['kind']
    if kind == 'struck':
        return sum(weight * exp(-t / decay) * sin(ratio * phase)
                   for ratio, weight, decay in voice['modes'])
    if kind == 'glass':
        slip = .045 * sin(TAU * 28 * t) + .018 * air
        return sum(weight * (1 - exp(-(t + .003) / (decay * .14))) * sin(ratio * (phase + slip))
                   for ratio, weight, decay in voice['modes'])
    if kind == 'pipe':
        breath = (.13 * exp(-t / .045) + .045) * air
        return (1 + .035 * sin(TAU * 5 * t)) * sin(phase) + .16 * sin(2 * phase) + breath
    if kind == 'reed':
        # Moving bands change the vowel while the note itself bends upward.
        formant = 1150 + 1850 * opening
        tone = 0.
        for h in range(1, 8):
            freq = h * hz
            band = 1 / (1 + ((freq - formant) / 360) ** 2)
            body = 1 / (1 + ((freq - 720) / 410) ** 2)
            tone += (.24 + 2.1 * band + 1.2 * body) * sin(h * phase) / h
        return tone
    if kind == 'bowed':
        bow = .065 * sin(TAU * 22 * t) + .016 * air
        return sum(sin(h * (phase + bow)) * gain for h, gain in
                   ((1, .30), (2, .72), (3, -.37), (4, .29), (5, -.17), (7, .09))) + .023 * air
    if kind == 'fm':
        index = .65 + 1.8 * opening + .23 * sin(TAU * 6 * t)
        return sin(phase + index * sin(phase * 1.49))
    raise ValueError(f'Unknown timbre: {kind}')


def add_note(clip, voice, rate, start, points, long_note, rng):
    offset = round(start * rate / 1000)
    hold = points[-1][0]
    release = voice['ringMs'] if long_note else min(14, voice['ringMs'])
    frames = round((hold + release) * rate / 1000)
    clip.samples.extend([0.] * max(0, offset + frames - len(clip.samples)))
    segment = 0
    phase = filtered = 0.
    for i in range(frames):
        t = i / rate
        ms = t * 1000
        while segment < len(points) - 2 and ms > points[segment + 1][0]:
            segment += 1
        t0, f0 = points[segment]
        t1, f1 = points[segment + 1]
        hz = f0 * (f1 / f0) ** min(1., (ms - t0) / (t1 - t0))
        opening = min(1., ms / 153) if long_note else .24
        vibrato = .009 * opening * sin(TAU * 6.4 * t) if long_note else 0.
        phase += TAU * hz * (1 + vibrato) / rate
        noise = rng.uniform(-1, 1)
        filtered += .26 * (noise - filtered)
        value = oscillator(voice, phase, hz, t, opening, noise - filtered)
        attack = min(1., ms / voice['attackMs'])
        remaining = min(1., (frames - 1 - i) / (release * rate / 1000))
        envelope = attack * attack * (3 - 2 * attack) * remaining * remaining
        clip.samples[offset + i] += .35 * envelope * value


def render_pair(clip_type, rate, phrase, voice, directory):
    key = voice['id']
    dry = clip_type(key + '-dry')
    rng = Random(key)
    for start in phrase['shortOnsetsMs']:
        notes = [(0, phrase['shortHz']), (phrase['shortLengthMs'], phrase['shortHz'])]
        add_note(dry, voice, rate, start, notes, False, rng)
    onset = phrase['riseOnsetMs']
    add_note(dry, voice, rate, onset, phrase['risePointsMsHz'], True, rng)
    wet = clip_type(key + '-room')
    wet.samples = dry.samples.copy()
    room = phrase['room']
    wet.room(onset, room['tailMs'], room['rt60Ms'], room['gain'])
    # One gain for both takes; a louder wet export would bias the comparison.
    rms = sqrt(sum(tanh(1.2 * x) ** 2 for x in dry.samples) / len(dry.samples))
    peak = max(max(abs(tanh(1.2 * x)) for x in wet.samples),
               max(abs(tanh(1.2 * x)) for x in dry.samples), rms * 3.5)
    return tuple(clip.save(directory, lambda _: peak) for clip in (dry, wet))


def make_reel(files, path, rate):
    with wave.open(str(path), 'wb') as out:
        out.setparams((1, 2, rate, 0, 'NONE', 'not compressed'))
        for i, file in enumerate(files):
            if i:
                out.writeframes(bytes(round(.36 * rate) * 2))
            with wave.open(str(file), 'rb') as sample:
                out.writeframes(sample.readframes(sample.getnframes()))


def make_page(voices, path):
    rows = []
    for n, voice in enumerate(voices, 1):
        key, name, note = (escape(voice[field], quote=True) for field in ('id', 'name', 'note'))
        file = f'se_skill_{key}-dry.wav'
        rows.append(f'<article data-id="{key}"><div><h2><span class="num">{n:02d}</span>{name}</h2>'
                    f'<p>{note}</p></div><audio aria-label="{name}" controls preload="none" src="{file}"></audio>'
                    f'<a href="{file}" download>WAV保存</a></article>')
    template = PAGE_TEMPLATE.read_text(encoding='utf-8')
    path.write_text(template.replace('<!-- voices -->', '\n'.join(rows)), encoding='utf-8')


def render(clip_type, rate, output):
    score = json.loads(SCORE.read_text(encoding='utf-8'))
    assert rate == score['sampleRate']
    output.mkdir(parents=True, exist_ok=True)
    pairs = [render_pair(clip_type, rate, score['phrase'], voice, output)
             for voice in score['instruments']]
    reel = output / 'ADV-spark-10.wav'
    make_reel([dry for dry, _ in pairs], reel, rate)
    page = output / 'index.html'
    make_page(score['instruments'], page)
    # Package the same page, files and order for offline listening.
    files = [(p.name, p) for pair in pairs for p in pair]
    files += [(reel.name, reel), ('index.html', page), (SCORE.name, SCORE)]
    with ZipFile(output / 'ADV-spark-10.zip', 'w') as archive:
        for name, source in files:
            entry = ZipInfo(name, (2026, 12, 11, 0, 0, 0))
            entry.compress_type = ZIP_DEFLATED
            archive.writestr(entry, source.read_bytes())
