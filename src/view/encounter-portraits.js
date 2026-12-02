const guide = new URL('../../labyrinth-guide.html', import.meta.url);
const rankNames = ['前衛', '中衛', '後衛'];

export function portraitList(members, links = true) {
  const list = document.createElement('div');
  list.className = 'members';
  for (const {id, name, image, count} of members) {
    const member = document.createElement(links ? 'a' : 'span');
    member.className = 'member';
    if (links) member.href = guide.href + '#monsters/' + id;
    const img = document.createElement('img');
    img.src = new URL(image, guide).href;
    img.alt = '';
    img.loading = 'lazy';
    member.append(img, document.createTextNode(count > 1 ? name + ' ×' + count : name));
    list.append(member);
  }
  return list;
}

export function portraitRanks(ranks, links = true) {
  const diagram = document.createElement('div');
  diagram.className = 'encounter-ranks';
  for (const [depth, members] of ranks.entries()) {
    if (!members.length) continue;
    const row = document.createElement('div'), label = document.createElement('b');
    row.className = 'encounter-rank';
    label.textContent = rankNames[depth];
    row.append(label, portraitList(members, links));
    diagram.append(row);
  }
  return diagram;
}
