// Rebuild the original field loops with Node and ffmpeg (libvorbis).
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const rate = 44100;
const tau = Math.PI * 2;
const destination = new URL('../../assets/audio/', import.meta.url);
mkdirSync(destination, { recursive: true });

function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Two low-pass stages and a DC/rumble cut model broad textures without pitched buzzing.
function noiseBand(random, lowHz, highHz) {
  const low = 1 - Math.exp(-tau * lowHz / rate);
  const high = 1 - Math.exp(-tau * highHz / rate);
  const gain = Math.sqrt(rate / highHz);
  let bass = 0, first = 0, second = 0;
  return () => {
    const white = random() * 2 - 1;
    bass += low * (white - bass);
    first += high * (white - bass - first);
    second += high * (first - second);
    return second * gain;
  };
}

function scene(seconds, seed) {
  const frames = rate * seconds;
  const channels = [new Float32Array(frames), new Float32Array(frames)];
  const random = randomSource(seed);
  // Fold the extra section onto the beginning, preserving a running noise bed at the seam.
  function bed(sample) {
    const overlap = rate;
    for (let i = 0; i < frames + overlap; i++) {
      const gains = sample(i / rate);
      const dest = i % frames;
      const blend = i < overlap ? Math.sin(i / overlap * Math.PI / 2)
        : i >= frames ? Math.cos(dest / overlap * Math.PI / 2) : 1;
      for (let c = 0; c < 2; c++) channels[c][dest] += gains[c] * blend;
    }
  }
  // Events crossing the end keep their decays at the beginning of the loop.
  function event(start, duration, pan, sample) {
    const offset = Math.round(start * rate);
    const left = Math.sqrt((1 - pan) / 2), right = Math.sqrt((1 + pan) / 2);
    for (let i = 0, n = Math.ceil(duration * rate); i < n; i++) {
      const value = sample(i / rate, i / n);
      const dest = (offset + i) % frames;
      channels[0][dest] += value * left;
      channels[1][dest] += value * right;
    }
  }
  return { seconds, random, channels, bed, event };
}

// A short damped thump with mismatched wooden/stone resonances.
function knock(s, start, pitch, pan, level) {
  const grain = noiseBand(s.random, 500, 2450);
  s.event(start, .17, pan, (t, position) => level * Math.min(1, t * 700) * (1 - position)
    * (Math.exp(-t * 36) * (Math.sin(tau * pitch * t) + .46 * Math.sin(tau * pitch * 2.69 * t))
       + .54 * Math.exp(-t * 91) * grain()));
}

function border(s) {
  const air = noiseBand(s.random, 65, 490);
  const draught = [noiseBand(s.random, 280, 900), noiseBand(s.random, 300, 1020)];
  s.bed(t => {
    const wind = air() * (.28 + .09 * Math.sin(.81 * t) + .045 * Math.sin(2.04 * t));
    const rustle = .10 + .055 * Math.sin(.47 * t + 1) + .025 * Math.sin(1.13 * t);
    return [wind + rustle * draught[0](), wind + rustle * draught[1]()];
  });
  // Two carts at different distances. Each wheel catches unevenly on the stones.
  for (const [start, beats, level, side] of [[1.5, 13, .67, -1], [14.9, 9, .43, 1]]) {
    let at = start;
    for (let i = 0; i < beats; i++) {
      const pass = .22 + .78 * Math.sin(Math.PI * (i + .5) / beats);
      const pan = side * (.58 - i / beats);
      knock(s, at, 80 + s.random() * 36, pan, level * pass);
      knock(s, at + .075 + .05 * s.random(), 142 + 35 * s.random(), pan, level * .50 * pass);
      if (i % 3 === 1) {
        const pitch = 245 + s.random() * 70;
        const rasp = noiseBand(s.random, 620, 1530);
        s.event(at + .15, .32, pan, (t, p) => level * pass * .44 * Math.sin(Math.PI * p) ** 2
          * (.65 * Math.sin(tau * (pitch * t - 40 * t * t) + .9 * Math.sin(73 * t))
             + .30 * Math.sin(tau * pitch * 1.93 * t) + .35 * rasp()));
      }
      at += .30 + .33 * s.random();
    }
  }
}

function market(s) {
  const crowd = noiseBand(s.random, 130, 620);
  const sides = [noiseBand(s.random, 350, 940), noiseBand(s.random, 370, 990)];
  s.bed(t => {
    const hubbub = crowd() * (.12 + .035 * Math.sin(t * .61));
    return [hubbub + .045 * sides[0](), hubbub + .045 * sides[1]()];
  });
  // Distant, indistinct speech: independent conversational pauses, pitches and vowel resonances.
  for (const [register, pan] of [[113, -.68], [162, .46], [132, .14], [185, -.34], [102, .63]]) {
    let at = s.random() * 2;
    while (at < s.seconds) {
      const syllables = 2 + Math.floor(s.random() * 4);
      for (let n = 0; n < syllables; n++) {
        const pitch = register * (.92 + .19 * s.random());
        const formant = 330 + 320 * s.random();
        const shape = Array.from({ length: 9 }, (_, i) => {
          const hz = (i + 1) * pitch;
          return (.14 + Math.exp(-((hz - formant) ** 2) / 27000)
            + .45 * Math.exp(-((hz - 1150) ** 2) / 88000)) / Math.sqrt(i + 1);
        });
        const duration = .13 + .19 * s.random(), gain = .048 + .06 * s.random();
        const bend = (s.random() - .5) * 36;
        s.event(at, duration, pan, (t, p) => {
          const phase = tau * (pitch * t + bend * t * t);
          let voice = 0;
          for (let i = 0; i < shape.length; i++) voice += shape[i] * Math.sin((i + 1) * phase);
          return gain * Math.sin(Math.PI * p) ** 1.5 * voice;
        });
        at += duration + .03 + .08 * s.random();
      }
      at += .44 + 1.8 * s.random();
    }
  }
  for (const start of [3.1, 9.6, 16.2, 23.4]) {
    const pan = .6 - s.random() * 1.2;
    knock(s, start, 185, pan, .52);
    knock(s, start + .18 + s.random() * .11, 249, pan, .33);
  }
}

function canal(s) {
  const current = noiseBand(s.random, 130, 950);
  const fizz = [noiseBand(s.random, 750, 3900), noiseBand(s.random, 950, 4500)];
  s.bed(t => {
    const water = current() * (.23 + .026 * Math.sin(t * 1.74));
    return [water + fizz[0]() * (.15 + .036 * Math.sin(t * 2.72)),
      water + fizz[1]() * (.16 + .041 * Math.sin(t * 2.31 + 1))];
  });
  // Droplets ring briefly above the running water, with a quieter return from the stonework.
  for (let at = .13; at < s.seconds; at += .045 + s.random() ** 2 * .46) {
    const pitch = 410 + s.random() ** 1.6 * 1400, pan = s.random() * 1.5 - .75;
    const level = .07 + s.random() ** 2 * .27, decay = 42 + s.random() * 44;
    const drop = t => level * Math.min(1, t * 900) * Math.exp(-decay * t)
      * Math.sin(tau * pitch * (t + 2.4 * t * t));
    s.event(at, .16, pan, drop);
    s.event(at + .062, .16, -pan * .6, t => .22 * drop(t));
  }
}

function lakeshore(s) {
  const breeze = noiseBand(s.random, 75, 480);
  const reeds = [noiseBand(s.random, 1150, 4500), noiseBand(s.random, 950, 3800)];
  s.bed(t => {
    const wind = breeze() * .13;
    const rustle = .035 + .022 * Math.sin(t * .70) + .009 * Math.sin(t * 1.85);
    return [wind + rustle * reeds[0](), wind + rustle * reeds[1]()];
  });
  for (let at = .28; at < s.seconds; at += 1.4 + 1.7 * s.random()) {
    const pan = (s.random() - .5) * .97, level = .25 + .18 * s.random();
    const wash = noiseBand(s.random, 160, 1450), foam = noiseBand(s.random, 670, 3400);
    const duration = 1.1 + .7 * s.random();
    s.event(at, duration, pan, (t, p) => {
      const crest = Math.sin(Math.PI * p ** .65) ** 2;
      const recede = Math.sin(Math.PI * p ** 1.55) ** 3;
      return level * (crest * wash() + .57 * recede * foam());
    });
    for (let i = 0; i < 3; i++) {
      const pitch = 200 + s.random() * 240;
      s.event(at + .26 + .3 * s.random(), .095, pan, (t, p) => level * (1 - p) ** 3
        * Math.min(1, t * 500) * Math.sin(tau * pitch * (t + 2.8 * t * t)));
    }
  }
}

function archive(s) {
  const room = noiseBand(s.random, 84, 430);
  const distance = [noiseBand(s.random, 210, 630), noiseBand(s.random, 200, 590)];
  s.bed(t => {
    const hush = room() * (.052 + .009 * Math.sin(.46 * t));
    return [hush + .022 * distance[0](), hush + .022 * distance[1]()];
  });
  // Each sheet lifts, flexes in several little creases, then settles on the stack.
  for (const at of [1.8, 5.45, 9.1, 10.2, 16.9, 22.7, 26.5]) {
    const pan = s.random() * .94 - .47, weight = .11 + .08 * s.random();
    const duration = .36 + .37 * s.random(), flutter = 8 + 8 * s.random();
    const edge = noiseBand(s.random, 880, 5100), body = noiseBand(s.random, 340, 1900);
    s.event(at, duration, pan, (t, p) => {
      const bend = Math.sin(Math.PI * p) ** 1.4;
      const ripple = .55 + .45 * Math.sin(tau * flutter * (t + t * t)) ** 4;
      return weight * bend * (edge() * ripple + body() * (.35 + .65 * p));
    });
    const landing = noiseBand(s.random, 280, 1640);
    s.event(at + duration * .86, .19, pan, (t, p) => weight * 1.17 * landing()
      * Math.min(1, t * 95) * (1 - p) ** 3);
  }
}

function workshop(s) {
  const air = noiseBand(s.random, 80, 340);
  const walls = [noiseBand(s.random, 155, 550), noiseBand(s.random, 185, 510)];
  s.bed(t => {
    const room = air() * (.11 + .015 * Math.sin(.72 * t));
    return [room + .062 * walls[0](), room + .062 * walls[1]()];
  });
  // A bench and a hand tool heard through a wall. The room returns a duller second tap.
  for (const [start, count, pitch, pan] of [[1.2, 4, 163, -.27], [7.3, 3, 189, .3],
    [14.6, 5, 158, -.27], [22.7, 3, 187, .3]]) {
    let at = start;
    for (let i = 0; i < count; i++) {
      const level = .18 + .15 * s.random(), hz = pitch * (.95 + .10 * s.random());
      knock(s, at, hz, pan, level);
      s.event(at + .035, .32, -pan, (t, p) => level * .28 * Math.min(1, t * 190) * (1 - p)
        * (Math.sin(tau * (hz * 2.35) * t) + .3 * Math.sin(tau * (hz * 4.22) * t)) * Math.exp(-t * 17));
      at += .31 + .32 * s.random();
    }
  }
  for (const at of [4.5, 5.3, 11.3, 12.2, 19.1, 20, 25.2]) {
    const scrape = noiseBand(s.random, 280, 1390);
    const duration = .47 + .36 * s.random(), teeth = 22 + 12 * s.random();
    s.event(at, duration, .22, (t, p) => .21 * scrape() * Math.sin(Math.PI * p) ** 1.3
      * (.68 + .32 * Math.sin(tau * teeth * (1.2 * t - .38 * t * t))));
  }
}

function graveyard(s) {
  const breeze = noiseBand(s.random, 50, 350);
  const trees = [noiseBand(s.random, 250, 710), noiseBand(s.random, 270, 810)];
  s.bed(t => {
    const low = breeze() * (.21 + .063 * Math.sin(.51 * t) + .036 * Math.sin(1.06 * t + .4));
    const drift = .11 + .047 * Math.sin(.65 * t - .8);
    return [low + trees[0]() * drift, low + trees[1]() * (.21 - drift)];
  });
  for (const [at, duration, pan] of [[.8, 3.4, -.55], [7.1, 2.6, .42], [13.2, 4.5, .18],
    [21.3, 2.9, -.38], [27.4, 3.3, .54]]) {
    const gust = noiseBand(s.random, 190, 850), leaves = noiseBand(s.random, 920, 3400);
    s.event(at, duration, pan, (t, p) => .18 * gust() * Math.sin(Math.PI * p) ** 2);
    s.event(at + .46, duration, -pan, (t, p) => .10 * leaves() * Math.sin(Math.PI * p) ** 2
      * (.64 + .20 * Math.sin(17.6 * t) + .14 * Math.sin(28.2 * t)));
  }
}

for (const [id, seconds, seed, compose] of [
  ['ambience_border', 26, 1147, border], ['ambience_market', 29, 4127, market],
  ['ambience_canal', 23, 9883, canal], ['ambience_lakeshore', 31, 2117, lakeshore],
  ['ambience_archive', 28, 2777, archive], ['ambience_workshop', 27, 3659, workshop],
  ['ambience_graveyard', 32, 9419, graveyard]
]) {
  const s = scene(seconds, seed);
  compose(s);
  let power = 0, peak = 0;
  for (const channel of s.channels) for (const v of channel) {
    power += v * v;
    peak = Math.max(peak, Math.abs(v));
  }
  const frames = s.channels[0].length;
  const gain = Math.min(.09 / Math.sqrt(power / (2 * frames)), .62 / peak);
  const pcm = Buffer.alloc(4 * frames);
  for (let i = 0; i < frames; i++) for (let c = 0; c < 2; c++) {
    pcm.writeInt16LE(Math.round(s.channels[c][i] * gain * 32767), 4 * i + 2 * c);
  }
  const output = fileURLToPath(new URL(id + '.ogg', destination));
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', String(rate),
    '-ac', '2', '-i', 'pipe:0', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact',
    '-c:a', 'libvorbis', '-q:a', '3', output], { input: pcm });
  console.log(`${id} ${seconds}s`);
}
