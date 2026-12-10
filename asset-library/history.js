import {categoryPicker,kinds} from './categories.js';

export function workshopDownloads({recipe,wav}) {
  const group=document.createElement('span');
  group.className='workshop-downloads';
  for (const [label,path] of [['編集原稿JSONを保存',recipe],['WAVを保存',wav]]) {
    const link=document.createElement('a');
    link.textContent=label;
    link.href=path;
    link.download='';
    group.append(link);
  }
  return group;
}

// Each revision points to the bytes that were heard at the time of the change.
export function soundHistory(entries, items, usageLabel, assetHash) {
  const root = document.getElementById('history-entries');
  const player = new Audio();
  const status = document.getElementById('history-status');
  const volume = document.getElementById('history-volume');
  const byAsset = new Map();
  const cards = [];
  const sections = new Map();
  let active, activeVersion, context, gain, generation = 0;
  function auditionGain() {
    return document.getElementById('history-boost').checked ? activeVersion?.listenBoost ?? 1 : 1;
  }
  function setGain() {
    if (auditionGain() > 1 && !context && window.AudioContext) {
      context = new AudioContext();
      gain = context.createGain();
      context.createMediaElementSource(player).connect(gain).connect(context.destination);
    }
    if (gain) gain.gain.value = auditionGain();
    return context?.state === 'suspended' ? context.resume() : undefined;
  }
  document.getElementById('history-boost').onchange = () => {setGain()?.catch(() => {});};

  function resetButton() {
    if (active) active.setAttribute('aria-pressed', 'false');
    active = null;
    activeVersion = null;
  }
  function stop() {
    generation++;
    player.pause();
    resetButton();
    status.textContent = '';
  }
  player.onended = () => {
    if (player.ended) {resetButton(); status.textContent = '再生が終了しました。';}
  };
  function setVolume() {
    player.volume = Number(volume.value) / 100;
    document.getElementById('history-percent').value = volume.value + '%';
  }
  volume.oninput = setVolume;
  setVolume();
  document.getElementById('history-stop').onclick = stop;
  const node = (tag, text) => {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  };
  for (const entry of entries) {
    for (const key of new Set([entry.asset, ...entry.versions.map(v => v.file)])) {
      if (!byAsset.has(key)) byAsset.set(key, []);
      byAsset.get(key).push(entry);
    }
    const item = items.get(entry.asset);
    const article = document.createElement('article');
    article.id = 'revision-' + entry.id;
    article.append(node('h4', entry.name), node('p', entry.note));
    if (entry.versions.some(v => v.listenBoost)) article.append(node('p', '小さかった旧音は当時の音量です。上の「小さい旧音を増幅」で聞き取りやすくできます。'));
    const controls = document.createElement('div');
    controls.className = 'revision-controls';
    for (const [i, version] of entry.versions.entries()) {
      const current = i === entry.versions.length - 1;
      const role = entry.versions.length === 1 ? '初版' : current ? '変更後' : i === entry.versions.length - 2 ? '変更前' : '過去版';
      const label = role + 'を再生';
      const button = node('button', version.label === role || version.label === '変更前' ? label : label + '（' + version.label + '）');
      button.type = 'button';
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', entry.name + '・' + button.textContent);
      button.onclick = async () => {
        const toggle = active === button && !player.paused;
        stop();
        if (toggle) return;
        const token = generation;
        active = button;
        activeVersion = version;
        button.setAttribute('aria-pressed','true');
        player.src = version.file;
        status.textContent = entry.name + ' ／ ' + version.label;
        try { await setGain(); if (token === generation) await player.play(); }
        catch {
          if (token === generation) {resetButton(); status.textContent = '音源を再生できませんでした。';}
        }
      };
      if (version.workshop) {
        const group=node('div','');
        group.className='revision-downloads';
        group.append(button,workshopDownloads({recipe:version.workshop.recipe,wav:version.workshop.wav??version.file}));
        controls.append(group);
      } else controls.append(button);
    }
    article.append(controls);
    const skills = (item?.refs ?? []).map(usageLabel).filter(name => name.startsWith('技・')).map(name => name.slice(2).split('（')[0]);
    const skillNames = [...new Set(skills)];
    if (skillNames.length > 7) {
      const details = document.createElement('details');
      details.append(node('summary', '使用技（' + skillNames.length + '件）'), node('p', skillNames.join('、')));
      article.append(details);
    } else if (skillNames.length) article.append(node('p', '使用技　' + skillNames.join('、')));
    if (item) {
      const link = node('a', '素材と使用先');
      link.href = assetHash(item);
      article.append(link);
    }
    if (entry.date) {
      const date = node('time', entry.date);
      date.dateTime = entry.date;
      article.append(date);
    }
    const row = item ?? {kind:'試聴音源',key:entry.asset};
    if (!sections.has(row.kind)) {
      const section = document.createElement('section');
      section.className = 'revision-group';
      section.append(node('h3', row.kind));
      sections.set(row.kind,section);
    }
    sections.get(row.kind).append(article);
    cards.push({article,row, text: [entry.id, article.textContent].join(' ').normalize('NFKC').toLowerCase()});
  }
  for (const kind of new Set([...kinds,...sections.keys()])) {
    if (sections.has(kind)) root.append(sections.get(kind));
  }
  const search = document.getElementById('history-query');
  const picker = categoryPicker(document.getElementById('history-kinds'),cards.map(c=>c.row),()=>{
    history.replaceState(null,'','#history'+picker.suffix());stop();filter();
  });
  function filter() {
    const words = search.value.normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean);
    let matches = 0;
    for (const {article, row, text} of cards) {
      article.hidden = !picker.matches(row) || !words.every(word => text.includes(word));
      if (!article.hidden) matches++;
    }
    for(const section of sections.values())section.hidden=!section.querySelector('article:not([hidden])');
    document.getElementById('history-count').textContent = matches + '件';
  }
  search.oninput = () => {stop(); filter();};
  filter();
  function open(route) {
    const id = route.get('history');
    const record = cards.find(c => c.article.id === 'revision-'+id);
    picker.select(route.get('kind') ?? record?.row.kind,route.get('use'));
    if (record) {
      search.value = '';
      if (!picker.matches(record.row)) picker.select(record.row.kind);
    }
    filter();
    record?.article.scrollIntoView({block:'center'});
  }
  return {byAsset, stop, open};
}
